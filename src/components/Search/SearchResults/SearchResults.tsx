import type { SearchResultsProps } from './types.ts';
import { useCallback } from 'react';
import styles from './SearchResults.module.scss';
import City from '../City/City.tsx';
import type { CityType } from '../City/types.ts';

export function SearchResults(props: SearchResultsProps) {
  const { results, setCity, onCloseModal } = props;

  const selectCity = useCallback(
    (result: CityType) => {
      setCity(result);
      onCloseModal();
    },
    [setCity, onCloseModal],
  );

  return (
    <div className={styles.list}>
      {results.map((city) => (
        <City onClick={selectCity} key={city.id} city={city} />
      ))}
    </div>
  );
}
