import type { CityProps } from './types.ts';
import type { KeyboardEvent } from 'react';

import styles from './City.module.scss';
import { FLAG_URL } from '../constants.ts';

export default function City(props: CityProps) {
  const { onClick, city } = props;

  const handleEnterPress = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter') {
      onClick(city);
    }
  };

  return (
    <li role={'menuitem'} onKeyDown={handleEnterPress} onClick={() => onClick(city)}>
    <button className={styles.city} onKeyDown={handleEnterPress} onClick={() => onClick(city)}>
      {city.name}
    </button>
  );
}
