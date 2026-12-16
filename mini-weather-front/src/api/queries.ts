import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type { Place } from '@shared/api';
import { fetchAirQuality, fetchForecast, fetchPlaces, fetchReverse } from './client';

const r2 = (n: number) => Math.round(n * 100) / 100;

export const forecastQuery = (place: Pick<Place, 'latitude' | 'longitude'>) =>
  queryOptions({
    queryKey: ['weather', r2(place.latitude), r2(place.longitude)] as const,
    queryFn: ({ signal }) => fetchForecast(place, signal),
    refetchInterval: 10 * 60 * 1000,
  });

export const airQualityQuery = (place: Pick<Place, 'latitude' | 'longitude'>) =>
  queryOptions({
    queryKey: ['air', r2(place.latitude), r2(place.longitude)] as const,
    queryFn: ({ signal }) => fetchAirQuality(place, signal),
    staleTime: 30 * 60 * 1000,
  });

export const geocodeQuery = (q: string, lang: string) =>
  queryOptions({
    queryKey: ['geocode', lang, q.trim().toLowerCase()] as const,
    queryFn: ({ signal }) => fetchPlaces(q.trim(), lang, signal),
    enabled: q.trim().length >= 2,
    staleTime: 60 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

export const reverseQuery = (place: Pick<Place, 'latitude' | 'longitude'>, lang: string, enabled: boolean) =>
  queryOptions({
    queryKey: ['reverse', lang, r2(place.latitude), r2(place.longitude)] as const,
    queryFn: ({ signal }) => fetchReverse(place, lang, signal),
    enabled,
    staleTime: 24 * 60 * 60 * 1000,
    retry: false,
  });
