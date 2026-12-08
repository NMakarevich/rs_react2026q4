import type { CityProps } from './types.ts';
import type { KeyboardEvent } from 'react';

export default function City(props: CityProps) {
  const { onClick, city } = props;

  const handleEnterPress = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === 'Enter') {
      onClick(city);
    }
  };

  return (
    <li role={'menuitem'} onKeyDown={handleEnterPress} onClick={() => onClick(city)}>
      {city.name}
    </li>
  );
}
