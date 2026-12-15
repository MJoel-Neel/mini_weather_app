import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { forecastQuery } from '@/api/queries';
import { ApiError } from '@/api/client';
import { WeatherContext } from '@/hooks/useWeather';
import { useNowInZone } from '@/hooks/useNow';
import { useI18n } from '@/hooks/useI18n';
import { useAppStore } from '@/store/useAppStore';
import { Welcome } from './Welcome';
import { PageSkeleton } from './Skeletons';
import { ErrorState } from './ErrorState';
import type { ForecastData, Place } from '@shared/api';

function Ready({ place, forecast, fetchedAt, stale, isFetching, refetch, children }: {
  place: Place; forecast: ForecastData; fetchedAt: string; stale: boolean; isFetching: boolean; refetch: () => void; children: ReactNode;
}) {
  const nowLocal = useNowInZone(forecast.timezone);
  return (
    <WeatherContext.Provider value={{ place, forecast, nowLocal, fetchedAt, stale, isFetching, refetch }}>
      {children}
    </WeatherContext.Provider>
  );
}

/** Charge les prévisions du lieu choisi et gère les états vide / chargement / erreur. */
export function WeatherGate({ children }: { children: ReactNode }) {
  const place = useAppStore((s) => s.place);
  const { t } = useI18n();
  const query = useQuery({ ...forecastQuery(place ?? { latitude: 0, longitude: 0 }), enabled: place !== null });

  if (!place) return <Welcome />;
  // Le squelette n'apparaît que lors du tout premier chargement (FRO-04).
  if (query.isPending) return <PageSkeleton label={t('a11y.loading')} />;
  if (query.isError || !query.data) {
    const code = query.error instanceof ApiError ? query.error.code : 'unknown';
    return <ErrorState code={code} onRetry={() => void query.refetch()} retrying={query.isFetching} />;
  }
  return (
    <Ready
      place={place}
      forecast={query.data.data}
      fetchedAt={query.data.fetchedAt}
      stale={query.data.stale}
      isFetching={query.isFetching}
      refetch={() => void query.refetch()}
    >
      {children}
    </Ready>
  );
}
