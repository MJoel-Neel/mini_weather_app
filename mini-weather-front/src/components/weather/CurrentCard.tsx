import { Droplets, Eye, Thermometer, Wind } from 'lucide-react';
import type { ReactNode } from 'react';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { getWeatherBackgroundPath } from '@/lib/weatherAssets';
import { dateOf } from '@/lib/time';

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium backdrop-blur-sm sm:text-sm">
      {icon}
      {children}
    </li>
  );
}

/** Carte principale : fond illustré selon la météo, texte blanc sur voile sombre. */
export function CurrentCard() {
  const { t, wmo } = useI18n();
  const { temp, speed } = useFormat();
  const { forecast, nowLocal } = useWeather();
  const { current, daily } = forecast;
  const di = Math.max(0, daily.time.indexOf(dateOf(nowLocal)));
  const bg = getWeatherBackgroundPath(current.weather_code, current.is_day);
  const ic = { size: 14, strokeWidth: 1.75, 'aria-hidden': true } as const;

  return (
    <section aria-label={wmo(current.weather_code)} className="relative overflow-hidden rounded-3xl text-white shadow-md">
      <img src={bg} alt="" aria-hidden="true" fetchPriority="high" decoding="async" width={1600} height={1000} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-slate-950/60" />
      <div className="relative p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-7xl font-semibold leading-none tracking-tighter tabular-nums sm:text-8xl">{temp(current.temperature_2m)}</p>
            <p className="mt-3 text-xl font-medium sm:text-2xl">{wmo(current.weather_code)}</p>
            <p className="mt-1 text-white/75">{t('current.highLow', { max: temp(daily.temperature_2m_max[di]), min: temp(daily.temperature_2m_min[di]) })}</p>
          </div>
          <WeatherIcon code={current.weather_code} isDay={current.is_day} className="size-24 shrink-0 drop-shadow-lg sm:size-36" />
        </div>
        <ul className="mt-6 flex flex-wrap gap-2">
          <Chip icon={<Thermometer {...ic} />}>{t('current.feelsLike', { temp: temp(current.apparent_temperature) })}</Chip>
          <Chip icon={<Droplets {...ic} />}>{Math.round(current.relative_humidity_2m)} %</Chip>
          <Chip icon={<Wind {...ic} />}>{speed(current.wind_speed_10m)}</Chip>
          <Chip icon={<Eye {...ic} />}>{(current.visibility / 1000).toFixed(current.visibility >= 10000 ? 0 : 1)} km</Chip>
        </ul>
      </div>
    </section>
  );
}
