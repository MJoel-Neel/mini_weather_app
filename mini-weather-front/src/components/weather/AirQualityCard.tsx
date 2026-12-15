import { useQuery } from '@tanstack/react-query';
import { airQualityQuery } from '@/api/queries';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { AQI_COLORS, aqiLevel } from '@/lib/aqi';
import { CardSkeleton } from './Skeletons';

export function AirQualityCard() {
  const { t } = useI18n();
  const { place } = useWeather();
  const q = useQuery(airQualityQuery(place));

  if (q.isPending) return <CardSkeleton />;
  const cur = q.data?.data.current;
  const value = cur?.european_aqi;

  if (q.isError || value == null || !cur) {
    return (
      <section className="rounded-lg bg-card p-4 shadow">
        <h2 className="mb-2 font-semibold">{t('aqi.title')}</h2>
        <p className="text-muted-foreground">{t('aqi.unavailable')}</p>
      </section>
    );
  }
  const level = aqiLevel(value);
  const rows: [string, number | null][] = [
    [t('aqi.pm25'), cur.pm2_5], [t('aqi.pm10'), cur.pm10], [t('aqi.no2'), cur.nitrogen_dioxide], [t('aqi.o3'), cur.ozone], [t('aqi.so2'), cur.sulphur_dioxide],
  ];
  return (
    <section className="rounded-lg bg-card p-4 shadow">
      <h2 className="mb-2 font-semibold">{t('aqi.title')}</h2>
      <p className="flex items-end gap-2">
        <span className="text-4xl font-bold" style={{ color: AQI_COLORS[level] }}>{Math.round(value)}</span>
        <span className="pb-1 font-medium">{t(`aqi.${level}`)}</span>
      </p>
      <p className="text-xs text-muted-foreground">{t('aqi.index')}</p>
      <dl className="mt-3 grid grid-cols-1 gap-y-1 text-xs">
        {rows.filter(([, v]) => v != null).map(([label, v]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{Math.round(v as number)} µg/m³</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
