import type { CityType } from '../City/types.ts';

export type SearchModalProps = {
  setCity: (city: CityType) => void;
  onCloseModal: () => void;
};

export type CityResponse = {
  results: CityType[];
  generationtime_ms: number;
};
