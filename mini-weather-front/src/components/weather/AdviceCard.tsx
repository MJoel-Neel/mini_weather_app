import { Lightbulb } from 'lucide-react';
import { useMemo } from 'react';
import { getAdvice, type AdviceId } from '@/lib/advice';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import type { MessageKey } from '@/lib/i18n';

export function AdviceCard() {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const advice = useMemo<AdviceId[]>(() => getAdvice(forecast, nowLocal), [forecast, nowLocal]);
  return (
    <section className="rounded-lg bg-card p-4 shadow">
      <h2 className="mb-2 flex items-center gap-2 font-semibold"><Lightbulb size={18} strokeWidth={1.5} aria-hidden="true" />{t('advice.title')}</h2>
      <ul className="list-inside list-disc space-y-1 text-muted-foreground marker:text-primary">
        {advice.map((a) => <li key={a}>{t(`advice.${a}` as MessageKey)}</li>)}
      </ul>
    </section>
  );
}
