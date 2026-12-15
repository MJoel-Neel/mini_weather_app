import { Droplets, Eye, Thermometer } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { getWeatherBackgroundPath } from '@/lib/weatherAssets';
import { dateOf } from '@/lib/time';

/** Carte principale : fond illustré selon la météo, texte blanc sur voile sombre. */
export function CurrentCard() {
  const { t, wmo } = useI18n();
  const { temp } = useFormat();
  const { forecast, nowLocal } = useWeather();
  const { current, daily } = forecast;
  const di = Math.max(0, daily.time.indexOf(dateOf(nowLocal)));
  const bg = getWeatherBackgroundPath(current.weather_code, current.is_day);

  return (
    <section aria-label={wmo(current.weather_code)} className="relative overflow-hidden rounded-lg text-white shadow">
      <img src={bg} alt="" aria-hidden="true" fetchPriority="high" decoding="async" width={1600} height={1000} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gray-900/65 dark:bg-black/55" />
      <div className="relative flex items-center justify-between gap-4 p-5 sm:p-8">
        <div>
          <p className="flex items-end gap-1 font-bold text-chart-3">
            <span className="text-7xl leading-none lg:text-8xl">{temp(current.temperature_2m)}</span>
          </p>
          <p className="mt-3 text-xl font-semibold lg:text-2xl">{wmo(current.weather_code)}</p>
          <p className="text-white/80">{t('current.highLow', { max: temp(daily.temperature_2m_max[di]), min: temp(daily.temperature_2m_min[di]) })}</p>
          <ul className="mt-4 space-y-1 text-xs text-white/90 lg:text-sm">
            <li className="flex items-center gap-1.5"><Thermometer size={14} strokeWidth={1.5} aria-hidden="true" />{t('current.feelsLike', { temp: temp(current.apparent_temperature) })}</li>
            <li className="flex items-center gap-1.5"><Droplets size={14} strokeWidth={1.5} aria-hidden="true" />{t('details.humidity')} {Math.round(current.relative_humidity_2m)} %</li>
            <li className="flex items-center gap-1.5"><Eye size={14} strokeWidth={1.5} aria-hidden="true" />{t('details.visibility')} {(current.visibility / 1000).toFixed(current.visibility >= 10000 ? 0 : 1)} km</li>
          </ul>
        </div>
        <WeatherIcon code={current.weather_code} isDay={current.is_day} className="size-24 shrink-0 md:size-40" />
      </div>
    </section>
  );
}
