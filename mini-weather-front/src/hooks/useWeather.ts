import { createContext, useContext } from 'react';
import type { ForecastData, Place } from '@shared/api';

export interface WeatherContextValue {
  place: Place;
  forecast: ForecastData;
  /** Heure locale du lieu, "YYYY-MM-DDTHH:mm". */
  nowLocal: string;
  fetchedAt: string;
  stale: boolean;
  isFetching: boolean;
  refetch: () => void;
}

export const WeatherContext = createContext<WeatherContextValue | null>(null);

export function useWeather(): WeatherContextValue {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather doit être utilisé sous <WeatherGate>');
  return ctx;
}
