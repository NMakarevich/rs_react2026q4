import {
  type ChangeEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { CityResponse, SearchModalProps } from './types.ts';
import { SearchResults } from '../SearchResults/SearchResults.tsx';
import styles from './SearchModal.module.scss';
import { SEARCH_URL } from '../constants.ts';
import type { CityType } from '../City/types.ts';
import Input from '../Input/Input.tsx';
import Spinner from '../../Spinner/Spinner.tsx';

export default function SearchModal(props: SearchModalProps) {
  const [cities, setCities] = useState<CityType[]>([]);
  const [timerId, setTimerId] = useState<null | ReturnType<typeof setTimeout>>();
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { setCity, onCloseModal } = props;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (timerId) {
        clearTimeout(timerId);
        setTimerId(null);
      }
      setTimerId(
        setTimeout(async () => {
          const searchTerm = e.target.value;
          if (searchTerm.length >= 3) {
            setStatus('pending');
            setErrorMessage('');
            const url = `${SEARCH_URL}/search`;
            const requestUrl = new URL(url);
            requestUrl.searchParams.set('name', encodeURI(searchTerm));
            try {
              const response = await fetch(requestUrl);
              if (!response.ok) {
                throw new Error(`Response returned ${response.status}}`);
              }
              const data = (await response.json()) as CityResponse;
              if (data.results && data.results.length > 0) {
                setCities(data.results);
                setStatus('success');
              } else {
                setCities([]);
                throw new Error('City is not found');
              }
            } catch (error) {
              if (error instanceof Error) {
                setErrorMessage(error.message);
              } else {
                setErrorMessage('Something went wrong');
              }
              setStatus('error');
              setCities([]);
            } finally {
              setStatus('idle');
            }
          }
        }, 400),
      );
    },
    [timerId],
  );

  const handleEscPress = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        onCloseModal();
      }
    },
    [onCloseModal],
  );

  return (
    <div className={styles.modal}>
      <div
        role="none"
        onKeyDown={handleEscPress}
        onClick={onCloseModal}
        className={styles.overlay}
      ></div>
      <div className={styles['modal-content']}>
        <Input
          id="search-city"
          name="search-city"
          placeholder="Enter City name"
          onChange={handleInputChange}
          ref={inputRef}
          min={3}
        />
        {status === 'pending' && <Spinner />}
        {status === 'success' ||
          (status === 'idle' && cities.length > 0 && (
            <SearchResults onCloseModal={onCloseModal} results={cities} setCity={setCity} />
          ))}
        {status === 'error' && <p className={styles.error}>{errorMessage}</p>}
      </div>
    </div>
  );
}
