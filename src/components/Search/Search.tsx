import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import SearchModal from './SearchModal/SearchModal.tsx';
import { CITY_URL, IMPERIAL_UNITS, WIND_DIRECTIONS } from './constants.ts';
import type { CityType } from './City/types.ts';
import Input from './Input/Input.tsx';

import styles from './Search.module.scss';
import type {
  SavedCity,
  Status,
  Units,
  WeatherAction,
  WeatherFailureResponse,
  WeatherState,
  WeatherSuccessResponse,
} from './types.ts';
import Spinner from '../Spinner/Spinner.tsx';
import useLocalStorage from '../../hooks/useLocalStorage.tsx';
import ErrorBoundaryTrigger from '../ErrorBoundaryTrigger/ErrorBoundaryTrigger.tsx';
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary.tsx';

function reducer(weatherState: WeatherState, action: WeatherAction): WeatherState {
  switch (action.type) {
    case 'loading': {
      return {
        ...weatherState,
        status: 'loading' as Status,
        city: action.payload.city,
        error: '',
      };
    }
    case 'error': {
      return {
        ...weatherState,
        status: 'error' as Status,
        error: action.payload.error,
      };
    }
    case 'updateUnits': {
      return {
        ...weatherState,
        units: action.payload.units,
        status: weatherState.city ? ('loading' as Status) : weatherState.status,
      };
    }
    case 'success': {
      return {
        ...weatherState,
        status: 'success' as Status,
        weather: action.payload.weather,
      };
    }
  }
}

export default function Search() {
  const [showModal, setShowModal] = useState(false);
  const abortController = useRef<AbortController | null>(null);
  const [savedData, saveCity] = useLocalStorage<SavedCity[]>('saved_cities', []);

  const initState: WeatherState = {
    city: null,
    weather: null,
    status: 'idle',
    units: 'metric',
    error: '',
  };

  const [state, dispatch] = useReducer(reducer, initState);

  const showSearchModal = useCallback(() => {
    setShowModal(true);
  }, []);

  const loadWeather = useCallback(
    async (city: CityType, units: Units) => {
      if (!city) {
        return;
      }
      if (abortController.current) {
        abortController.current.abort();
        abortController.current = null;
      }
      const url = new URL(`${CITY_URL}/v1/forecast`);
      const params = {
        latitude: city.latitude,
        longitude: city.longitude,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'weather_code',
          'wind_speed_10m',
          'wind_direction_10m',
        ],
        ...(units === 'imperial' && IMPERIAL_UNITS),
      };
      Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          url.searchParams.append(key, encodeURI(value.join(',')));
        } else url.searchParams.append(key, encodeURI(String(value)));
      });
      dispatch({ type: 'loading', payload: { city } });
      try {
        abortController.current = new AbortController();
        const response = await fetch(url.toString().replace(CITY_URL, ''), {
          signal: abortController.current.signal,
        });
        if (!response.ok) {
          const data: WeatherFailureResponse = await response.json();
          throw new Error(data.reason);
        }
        const data: WeatherSuccessResponse = await response.json();

        dispatch({
          type: 'success',
          payload: {
            weather: {
              temperature: `${data.current.temperature_2m} ${data.current_units.temperature_2m}`,
              humidity: `${data.current.relative_humidity_2m} ${data.current_units.relative_humidity_2m}`,
              weatherCode: `${data.current.weather_code} ${data.current_units.weather_code}`,
              windSpeed: `${data.current.wind_speed_10m} ${data.current_units.wind_speed_10m}`,
              windDirection: data.current.wind_direction_10m,
            },
          },
        });
      } catch (error: unknown) {
        if (error instanceof Error) {
          if (error.name !== 'AbortError') {
            dispatch({ type: 'error', payload: { error: error.message } });
          }
        } else {
          dispatch({ type: 'error', payload: { error: 'Unknown error' } });
        }
      }
    },
    [dispatch],
  );

  const setCity = useCallback(
    (city: CityType) => {
      dispatch({ type: 'loading', payload: { city } });
    },
    [dispatch],
  );

  const windDirection = useMemo(() => {
    if (state.weather) {
      const angleQuadrant = Math.floor(state.weather.windDirection / 22.5);
      return WIND_DIRECTIONS[angleQuadrant];
    }
  }, [state.weather]);

  const handleChangeUnits = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const {
        target: { id },
      } = event;
      dispatch({ type: 'updateUnits', payload: { units: id as Units } });
    },
    [dispatch],
  );

  const isSaved = useMemo(() => {
    if (state.city) {
      const city = savedData.find((data) => data.city.id === state.city?.id);
      if (city) {
        return city.units === state.units;
      }
    }
    return false;
  }, [savedData, state.city, state.units]);

  const addToSaved = useCallback(() => {
    if (state.city) {
      const data: SavedCity = {
        ...state,
        city: state.city,
      };
      const savedIndex = savedData.findIndex((saved) => saved.city.id === data.city.id);
      if (savedIndex === -1) {
        saveCity([...savedData, data]);
      } else {
        saveCity([...savedData.slice(0, savedIndex), data, ...savedData.slice(savedIndex + 1)]);
      }
    }
  }, [saveCity, state, savedData]);

  const deleteFromSaved = useCallback(
    (id: number) => {
      const data = savedData.filter((saved) => saved.city.id !== id);
      saveCity(data);
    },
    [saveCity, savedData],
  );

  useEffect(() => {
    if (state.city && state.status === 'loading') {
      loadWeather(state.city, state.units);
    }
  }, [state.city, state.units, state.status, loadWeather]);

  return (
    <>
      <section className={`${styles.section} ${styles.search}`}>
        <Input
          id="selected-city"
          name="selected-city"
          type="text"
          placeholder="Select city"
          defaultValue={state.city?.name}
          onFocus={showSearchModal}
        />
        {showModal &&
          createPortal(
            <SearchModal onCloseModal={() => setShowModal(false)} setCity={setCity} />,
            document.body,
          )}
      </section>
      <section className={`${styles.section} ${styles.weather}`}>
        <div className={styles.units}>
          <span>Units: </span>
          <div className={styles['units-radios']}>
            <label className={styles['radio-label']}>
              Metric
              <input
                className="radio"
                type="radio"
                id="metric"
                name="unit"
                checked={state.units === 'metric'}
                onChange={handleChangeUnits}
              />
            </label>
            <label className={styles['radio-label']}>
              Imperial
              <input
                className="radio"
                type={'radio'}
                id="imperial"
                name="unit"
                checked={state.units === 'imperial'}
                onChange={handleChangeUnits}
              />
            </label>
          </div>
        </div>
        <div className={styles['weather-info']}>
          {!state.weather && <p className={styles.info}>Select city</p>}
          {state.status === 'loading' && <Spinner />}
          {state.status === 'error' && <p className={styles.error}>{state.error}</p>}
          {state.status === 'success' && (
            <>
              <h2 className={styles['heading']}>Weather in {state.city?.name}</h2>
              <p className={styles.info}>
                Temperature: {state.weather?.temperature} Humidity: {state.weather?.humidity} Wind:{' '}
                {state.weather?.windSpeed} {windDirection}
              </p>
              {!isSaved && (
                <button className={styles.button} onClick={addToSaved}>
                  Save Result
                </button>
              )}
            </>
          )}
        </div>
      </section>
      {savedData.length > 0 && (
        <section className={`${styles.section} ${styles.saved}`}>
          <h2 className={styles.heading}>Saved Locations</h2>
          <ul className={styles['saved-locations']}>
            {savedData.map((data) => (
              <li className={styles['saved-location']} key={data.city?.id}>
                <h3>{data.city?.name} </h3>
                <p className={styles.info}>
                  Temperature: {data.weather?.temperature} Humidity: {data.weather?.humidity} Wind:{' '}
                  {data.weather?.windSpeed} {windDirection}
                </p>{' '}
                <p>
                  (Units: {data.units}, status: {data.status}
                  {data.error ? `, error: ${data.error}` : ''})
                </p>
                <button className={styles.button} onClick={() => deleteFromSaved(data.city.id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ErrorBoundary>
        <ErrorBoundaryTrigger />
      </ErrorBoundary>
    </>
  );
}
