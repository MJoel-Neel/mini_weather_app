import { Cloud, Compass, Droplets, Eye, Gauge, Thermometer, Umbrella, Wind } from 'lucide-react';
import type { ReactNode } from 'react';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { windDirectionKey, formatMm } from '@/lib/units';

function Item({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-sm">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">{icon}{label}</div>
      <div className="text-xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}

export function DetailsGrid() {
  const { t } = useI18n();
  const { temp, speed } = useFormat();
  const { forecast } = useWeather();
  const c = forecast.current;
  const ic = { size: 14, strokeWidth: 1.75, 'aria-hidden': true } as const;
  return (
    <section aria-label={t('details.title')}>
      <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('details.title')}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Item icon={<Droplets {...ic} />} label={t('details.humidity')} value={`${Math.round(c.relative_humidity_2m)} %`} />
        <Item icon={<Wind {...ic} />} label={t('details.wind')} value={<>{speed(c.wind_speed_10m)} <span className="text-xs font-normal text-muted-foreground">{t(`dir.${windDirectionKey(c.wind_direction_10m)}`)}</span></>} />
        <Item icon={<Compass {...ic} />} label={t('details.gusts')} value={speed(c.wind_gusts_10m)} />
        <Item icon={<Gauge {...ic} />} label={t('details.pressure')} value={`${Math.round(c.pressure_msl)} hPa`} />
        <Item icon={<Eye {...ic} />} label={t('details.visibility')} value={`${(c.visibility / 1000).toFixed(c.visibility >= 10000 ? 0 : 1)} km`} />
        <Item icon={<Cloud {...ic} />} label={t('details.cloud')} value={`${Math.round(c.cloud_cover)} %`} />
        <Item icon={<Thermometer {...ic} />} label={t('details.dew')} value={temp(c.dew_point_2m)} />
        <Item icon={<Umbrella {...ic} />} label={t('details.precip')} value={formatMm(c.precipitation)} />
      </div>
    </section>
  );
}
