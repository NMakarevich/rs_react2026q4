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
import { BASE_URL } from '../constants.ts';
import type { CityType } from '../City/types.ts';
import Input from '../Input/Input.tsx';

export default function SearchModal(props: SearchModalProps) {
  const [cities, setCities] = useState<CityType[]>([]);
  const [timerId, setTimerId] = useState<null | ReturnType<typeof setTimeout>>();
  const [pending, setPending] = useState(false);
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
          setPending(true);
          if (searchTerm.length >= 3) {
            const url = `${BASE_URL}/search`;
            const requestUrl = new URL(url);
            requestUrl.searchParams.set('name', encodeURI(searchTerm));
            try {
              const response = await fetch(requestUrl);
              if (!response.ok) {
                throw new Error(`Response returned ${response.status}}`);
              }
              const data = (await response.json()) as CityResponse;
              if (data.results) {
                setCities(data.results);
              } else {
                setCities([]);
              }
            } catch (error) {
              if (error instanceof Error) {
                console.log(error.message);
              } else {
                console.log('Something went wrong');
              }
              setCities([]);
            }
          } else {
            setCities([]);
          }
          setPending(false);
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
        {pending ? (
          <p>Loading...</p>
        ) : (
          <SearchResults onCloseModal={onCloseModal} results={cities} setCity={setCity} />
        )}
      </div>
    </div>
  );
}
