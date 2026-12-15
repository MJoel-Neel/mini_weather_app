import { Lightbulb } from 'lucide-react';
import { useMemo } from 'react';
import { SectionCard } from './SectionCard';
import { getAdvice, type AdviceId } from '@/lib/advice';
import { useI18n } from '@/hooks/useI18n';
import { useWeather } from '@/hooks/useWeather';
import type { MessageKey } from '@/lib/i18n';

export function AdviceCard() {
  const { t } = useI18n();
  const { forecast, nowLocal } = useWeather();
  const advice = useMemo<AdviceId[]>(() => getAdvice(forecast, nowLocal), [forecast, nowLocal]);
  return (
    <SectionCard title={t('advice.title')} icon={<Lightbulb size={14} aria-hidden="true" />}>
      <ul className="list-inside list-disc space-y-1 marker:text-primary">
        {advice.map((a) => <li key={a}>{t(`advice.${a}` as MessageKey)}</li>)}
      </ul>
    </SectionCard>
  );
}
