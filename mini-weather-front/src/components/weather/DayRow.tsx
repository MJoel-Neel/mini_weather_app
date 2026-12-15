import { Link, useLocation } from 'react-router';
import { Droplets, Wind } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { dateOf, formatDayMonth, formatWeekday } from '@/lib/time';
import { formatMm } from '@/lib/units';

export function DayRow({ index, detailed }: { index: number; detailed?: boolean }) {
  const { t, lang, wmo } = useI18n();
  const { temp, speed } = useFormat();
  const { forecast, nowLocal } = useWeather();
  const { search } = useLocation();
  const d = forecast.daily;
  const day = d.time[index];
  const isToday = day === dateOf(nowLocal);
  const params = new URLSearchParams(search);
  params.set('d', day);

  return (
    <li>
      <Link
        to={{ pathname: '/weather/hourly', search: `?${params.toString()}` }}
        className="grid grid-cols-[4.5rem_auto_1fr_auto] items-center gap-3 rounded-lg bg-card p-3 shadow transition-colors hover:bg-secondary sm:grid-cols-[7rem_auto_1fr_auto]"
      >
        <span>
          <span className="block font-semibold capitalize">{isToday ? t('daily.today') : formatWeekday(day, lang)}</span>
          <span className="block text-xs text-muted-foreground">{formatDayMonth(day, lang)}</span>
        </span>
        <WeatherIcon code={d.weathercode[index]} isDay className="size-11" />
        <span className="min-w-0">
          <span className="block truncate">{wmo(d.weathercode[index])}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Droplets size={11} aria-hidden="true" />{t('daily.rain', { value: `${Math.round(d.precipitation_probability_max[index] ?? 0)} %` })}</span>
            {detailed && <span>{t('daily.sum', { value: formatMm(d.precipitation_sum[index]) })}</span>}
            {detailed && <span className="flex items-center gap-1"><Wind size={11} aria-hidden="true" />{speed(d.wind_speed_10m_max[index])}</span>}
          </span>
        </span>
        <span className="text-right text-lg font-bold">
          <span className="text-chart-3">{temp(d.temperature_2m_max[index])}</span>
          <span className="ml-2 font-normal text-muted-foreground">{temp(d.temperature_2m_min[index])}</span>
        </span>
      </Link>
    </li>
  );
}
