import type { CityType } from './City/types.ts';

export type WeatherState = {
  status: Status;
  city: CityType | null;
  units: Units;
  weather: Weather | null;
  error: string;
};

export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export type WeatherSuccessResponse = {
  latitude: 89.94727;
  longitude: 36.0;
  current_units: {
    temperature_2m: '°C' | '°F';
    relative_humidity_2m: '%';
    rain: 'mm' | 'inch';
    weather_code: 'wmo code';
    wind_speed_10m: 'km/h' | 'mp/h';
    wind_direction_10m: '°';
    snowfall: 'cm' | 'inch';
  };
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    rain: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    snowfall: number;
  };
};

export type WeatherFailureResponse = {
  error: boolean;
  reason: string;
};

export type Weather = {
  temperature: string;
  humidity: string;
  windSpeed: string;
  windDirection: number;
  weatherCode: string;
};

export type WeatherAction =
  | { type: 'loading'; payload: { city: CityType } }
  | { type: 'success'; payload: { weather: Weather } }
  | { type: 'error'; payload: { error: string } }
  | { type: 'updateUnits'; payload: { units: Units } };

export type SavedCity = {
  status: Status;
  city: CityType;
  units: Units;
  weather: Weather | null;
  error: string;
};
