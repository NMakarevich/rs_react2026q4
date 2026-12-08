import {
  type ChangeEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { SearchModalProps } from './types.ts';
import { SearchResults } from '../SearchResults/SearchResults.tsx';
import styles from './SearchModal.module.scss';
import useDebounce from './useDebounce.tsx';
import { BASE_URL } from '../constants.ts';
import type { CityType } from '../City/types.ts';

export default function SearchModal(props: SearchModalProps) {
  const [cities, setCities] = useState<CityType[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setCity, onCloseModal } = props;

  const { value, debounceInput } = useDebounce(400);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      debounceInput(e.target.value);
    },
    [debounceInput],
  );

  const handleEscPress = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape') {
        onCloseModal();
      }
    },
    [onCloseModal],
  );

  useEffect(() => {
    if (value) {
      const url = `${BASE_URL}/search`;
      const requestUrl = new URL(url);
      requestUrl.searchParams.set('name', encodeURI(value));
      fetch(requestUrl)
        .then((response) => response.json())
        .then((data: { generationtime_ms: number; results: CityType[] }) =>
          setCities(data.results),
        );
    }
  }, [value]);

  return (
    <div className={styles.modal}>
      <div
        role="none"
        onKeyDown={handleEscPress}
        onClick={onCloseModal}
        className={styles.overlay}
      ></div>
      <div className={styles['modal-content']}>
        <input onChange={handleInputChange} ref={inputRef} />
        <SearchResults onCloseModal={onCloseModal} results={cities} setCity={setCity} />
      </div>
    </div>
  );
}
