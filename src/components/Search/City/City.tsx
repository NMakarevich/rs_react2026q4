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
    <button className={styles.city} onKeyDown={handleEnterPress} onClick={() => onClick(city)}>
      <img
        className={styles['city-flag']}
        src={`${FLAG_URL}/${city.country_code.toLowerCase()}.svg`}
        alt={`${city.name} flag`}
      />
      <div className={styles['city-info']}>
        <h2 className={styles['city-heading']}>{city.name}</h2>
        <div className={styles['city-description']}>
          <p className={styles['country']}>
            {city.country}{' '}
            <span className={styles['city-coordinates']}>
              ({city.latitude} {city.longitude})
            </span>
          </p>
        </div>
      </div>
    </button>
  );
}
