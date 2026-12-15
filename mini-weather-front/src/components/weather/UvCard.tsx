import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import { dateOf } from '@/lib/time';
import { uvLevel } from '@/lib/sun';

const COLORS = { low: '#2f9e6e', moderate: '#d9a400', high: '#e8590c', veryHigh: '#c92a2a', extreme: '#7b1fa2' } as const;

export function UvCard({ day }: { day?: string }) {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const target = day ?? dateOf(nowLocal);
  const isToday = target === dateOf(nowLocal);
  const i = forecast.daily.time.indexOf(target);
  const max = i >= 0 ? forecast.daily.uv_index_max[i] : null;
  // Aujourd'hui, on affiche l'UV actuel ; sinon le maximum prévu du jour.
  const value = isToday ? forecast.current.uv_index : max;
  if (value == null) return null;
  const level = uvLevel(value);

  return (
    <section className="rounded-lg bg-card p-4 shadow">
      <h2 className="mb-2 font-semibold">{t('uv.title')}</h2>
      <p className="flex items-end gap-2">
        <span className="text-4xl font-bold" style={{ color: COLORS[level] }}>{value.toFixed(1)}</span>
        <span className="pb-1 font-medium">{t(`uv.${level}`)}</span>
      </p>
      <div className="mt-3 h-2 rounded-full bg-muted" role="presentation">
        <div className="h-2 rounded-full" style={{ width: `${Math.min(100, (value / 12) * 100)}%`, backgroundColor: COLORS[level] }} />
      </div>
      {max != null && <p className="mt-2 text-xs text-muted-foreground">{t('uv.max', { value: max.toFixed(1) })}</p>}
    </section>
  );
}
