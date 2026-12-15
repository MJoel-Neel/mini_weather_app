import { Link, useLocation } from 'react-router';
import { Droplets, Wind } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { dateOf, formatDayMonth, formatWeekday } from '@/lib/time';
import { formatMm } from '@/lib/units';

interface DayRowProps {
  index: number;
  detailed?: boolean;
  /** Bornes de la semaine (°C) pour dessiner la barre d'amplitude. */
  range: { min: number; max: number };
}

export function DayRow({ index, detailed, range }: DayRowProps) {
  const { t, lang, wmo } = useI18n();
  const { temp, speed } = useFormat();
  const { forecast, nowLocal } = useWeather();
  const { search } = useLocation();
  const d = forecast.daily;
  const day = d.time[index];
  const isToday = day === dateOf(nowLocal);
  const params = new URLSearchParams(search);
  params.set('d', day);

  const span = Math.max(range.max - range.min, 1);
  const left = ((d.temperature_2m_min[index] - range.min) / span) * 100;
  const width = Math.max(((d.temperature_2m_max[index] - d.temperature_2m_min[index]) / span) * 100, 6);

  return (
    <li>
      <Link
        to={{ pathname: '/weather/hourly', search: `?${params.toString()}` }}
        className="grid grid-cols-[4.5rem_auto_1fr] items-center gap-3 rounded-2xl bg-card p-3 shadow-sm transition-colors hover:bg-accent sm:grid-cols-[6.5rem_auto_1fr_11rem]"
      >
        <span>
          <span className="block font-semibold capitalize">{isToday ? t('daily.today') : formatWeekday(d.time[index], lang)}</span>
          <span className="block text-xs text-muted-foreground">{formatDayMonth(day, lang)}</span>
        </span>
        <WeatherIcon code={d.weathercode[index]} isDay className="size-9" tile />
        <span className="min-w-0">
          <span className="block truncate">{wmo(d.weathercode[index])}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Droplets size={11} aria-hidden="true" />{t('daily.rain', { value: `${Math.round(d.precipitation_probability_max[index] ?? 0)} %` })}</span>
            {detailed && <span>{t('daily.sum', { value: formatMm(d.precipitation_sum[index]) })}</span>}
            {detailed && <span className="flex items-center gap-1"><Wind size={11} aria-hidden="true" />{speed(d.wind_speed_10m_max[index])}</span>}
          </span>
        </span>
        <span className="col-span-3 flex items-center gap-2 tabular-nums sm:col-span-1">
          <span className="w-9 text-right text-muted-foreground">{temp(d.temperature_2m_min[index])}</span>
          <span className="relative h-1.5 flex-1 rounded-full bg-muted" aria-hidden="true">
            <span className="absolute inset-y-0 rounded-full bg-primary" style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }} />
          </span>
          <span className="w-9 font-semibold">{temp(d.temperature_2m_max[index])}</span>
        </span>
      </Link>
    </li>
  );
}
