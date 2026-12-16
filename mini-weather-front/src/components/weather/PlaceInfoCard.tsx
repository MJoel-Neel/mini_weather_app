import { MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { SectionCard } from './SectionCard';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { formatCoordinates, formatUtcOffset, placeTitle } from '@/lib/place';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

/** Informations sur le lieu affiché : identité, coordonnées, altitude, fuseau et heure locale. */
export function PlaceInfoCard() {
  const { t } = useI18n();
  const { clock } = useFormat();
  const { place, forecast, nowLocal } = useWeather();
  const named = Boolean(place.name);

  return (
    <SectionCard title={t('place.info')} icon={<MapPin size={14} aria-hidden="true" />}>
      <p className="mb-2 text-xs text-muted-foreground">
        {place.isGeolocated ? t('place.source.gps') : t('place.source.search')}
        {place.isGeolocated && !named ? ` · ${t('place.notNamed')}` : ''}
      </p>
      <dl className="divide-y divide-border/60">
        {named && <Row label={t('place.name')}>{placeTitle(place, t('place.myPosition'))}</Row>}
        {place.admin1 && <Row label={t('place.region')}>{place.admin1}</Row>}
        {place.country && <Row label={t('place.country')}>{place.country}</Row>}
        <Row label={t('place.coords')}>{formatCoordinates(place.latitude, place.longitude)}</Row>
        <Row label={t('place.elevation')}>{Math.round(forecast.elevation)} m</Row>
        <Row label={t('place.timezone')}>
          {forecast.timezone} <span className="text-muted-foreground">({formatUtcOffset(forecast.utc_offset_seconds)})</span>
        </Row>
        <Row label={t('place.localTime')}>{clock(nowLocal)}</Row>
      </dl>
    </SectionCard>
  );
}
