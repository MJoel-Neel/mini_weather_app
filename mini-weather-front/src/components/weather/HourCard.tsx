import { Droplets, Wind } from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';

export function HourCard({ index, isNow }: { index: number; isNow?: boolean }) {
  const { t } = useI18n();
  const { temp, speed, clock } = useFormat();
  const { forecast } = useWeather();
  const h = forecast.hourly;
  const sub = isNow ? 'text-primary-foreground/80' : 'text-muted-foreground';
  return (
    <li className={`flex w-24 shrink-0 flex-col items-center gap-1 rounded-2xl p-3 shadow-sm ${isNow ? 'bg-primary text-primary-foreground' : 'bg-card'}`}>
      <span className="text-xs font-medium tabular-nums">{isNow ? t('hourly.now') : clock(h.time[index])}</span>
      <WeatherIcon code={h.weathercode[index]} isDay={h.is_day[index]} className="size-9" tile />
      <span className="text-lg font-semibold tabular-nums">{temp(h.temperature_2m[index])}</span>
      <span className={`flex items-center gap-1 text-xs ${sub}`}><Droplets size={11} aria-hidden="true" />{Math.round(h.precipitation_probability[index] ?? 0)} %</span>
      <span className={`flex items-center gap-1 text-xs ${sub}`}><Wind size={11} aria-hidden="true" />{speed(h.wind_speed_10m[index])}</span>
    </li>
  );
}
