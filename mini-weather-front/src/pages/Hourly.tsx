import { useSearchParams } from 'react-router';
import { WeatherGate } from '@/components/weather/WeatherGate';
import { PlaceHeader } from '@/components/weather/PlaceHeader';
import { HourCard } from '@/components/weather/HourCard';
import { SunCard } from '@/components/weather/SunCard';
import { UvCard } from '@/components/weather/UvCard';
import { usePageMeta } from '@/components/weather/pageMeta';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { ScrollRow } from '@/components/ui/scroll-row';
import { dateOf, formatDayMonth, formatWeekday, hoursOfDayIndices } from '@/lib/time';

function HourlyContent() {
  const { t, lang } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const [params, setParams] = useSearchParams();
  const today = dateOf(nowLocal);
  const days = forecast.daily.time.filter((d) => d >= today).slice(0, 7);
  const requested = params.get('d');
  const day = requested && days.includes(requested) ? requested : today;
  const hourStart = `${nowLocal.slice(0, 13)}:00`;
  const idx = hoursOfDayIndices(forecast.hourly.time, day);

  const select = (d: string) => {
    const next = new URLSearchParams(params);
    next.set('d', d);
    setParams(next, { replace: true });
  };

  return (
    <>
      <ScrollRow label={t('hourly.dayPicker')} className="mb-4 gap-2 py-1">
        {days.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => select(d)}
            aria-pressed={d === day}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium shadow-sm transition-colors ${d === day ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}
          >
            <span className="capitalize">{d === today ? t('daily.today') : formatWeekday(d, lang)}</span> {formatDayMonth(d, lang)}
          </button>
        ))}
      </ScrollRow>
      {idx.length === 0 ? (
        <p className="text-muted-foreground">{t('hourly.none')}</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 [&>li]:w-auto">
          {idx.map((i) => <HourCard key={forecast.hourly.time[i]} index={i} isNow={day === today && forecast.hourly.time[i] === hourStart} />)}
        </ul>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <SunCard day={day} />
        <UvCard day={day} />
      </div>
    </>
  );
}

export default function Hourly() {
  usePageMeta('meta.hourly.title');
  const { t } = useI18n();
  return (
    <WeatherGate>
      <PlaceHeader heading={t('hourly.title')} />
      <HourlyContent />
    </WeatherGate>
  );
}
