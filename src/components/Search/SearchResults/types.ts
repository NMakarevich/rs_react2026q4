import type { CityType } from '../City/types.ts';

export type SearchResultsProps = {
  results: CityType[];
  setCity: (result: CityType) => void;
  onCloseModal: () => void;
};
