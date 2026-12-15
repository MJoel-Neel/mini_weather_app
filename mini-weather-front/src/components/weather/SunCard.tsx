import { Sunrise, Sunset } from 'lucide-react';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { dateOf, formatDuration } from '@/lib/time';
import { getSunInfo } from '@/lib/sun';

/** `day` = "YYYY-MM-DD" ; par défaut, aujourd'hui dans le lieu. */
export function SunCard({ day }: { day?: string }) {
  const { t } = useI18n();
  const { clock } = useFormat();
  const { forecast, nowLocal } = useWeather();
  const target = day ?? dateOf(nowLocal);
  const i = forecast.daily.time.indexOf(target);
  const sunrise = i >= 0 ? forecast.daily.sunrise[i] : undefined;
  const sunset = i >= 0 ? forecast.daily.sunset[i] : undefined;
  const info = getSunInfo(sunrise, sunset, nowLocal);

  // Arc : demi-cercle, le soleil se déplace de gauche à droite.
  const p = info?.progress ?? 0;
  const angle = Math.PI * (1 - p);
  const cx = 100 + 80 * Math.cos(angle);
  const cy = 100 - 80 * Math.sin(angle);

  return (
    <section className="rounded-lg bg-card p-4 shadow">
      <h2 className="mb-2 font-semibold">{t('sun.title')}</h2>
      {!info || !sunrise || !sunset ? (
        <p className="text-muted-foreground">{t('sun.none')}</p>
      ) : (
        <>
          <svg viewBox="0 0 200 110" className="mx-auto h-auto w-full max-w-64" aria-hidden="true">
            <path d="M20,100 A80,80 0 0 1 180,100" fill="none" strokeWidth={2} strokeDasharray="4 4" className="stroke-muted-foreground/50" />
            <line x1="10" y1="100" x2="190" y2="100" strokeWidth={1} className="stroke-muted-foreground/50" />
            {info.phase === 'during' && <circle cx={cx} cy={cy} r={8} className="fill-amber-400" />}
          </svg>
          <div className="mt-1 flex justify-between text-sm">
            <span className="flex items-center gap-1.5"><Sunrise size={16} strokeWidth={1.5} aria-hidden="true" />{t('sun.sunrise')} {clock(sunrise)}</span>
            <span className="flex items-center gap-1.5"><Sunset size={16} strokeWidth={1.5} aria-hidden="true" />{t('sun.sunset')} {clock(sunset)}</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{t('sun.dayLength', { duration: formatDuration(info.dayLengthMinutes) })} · {t(`sun.${info.phase}`)}</p>
        </>
      )}
    </section>
  );
}
