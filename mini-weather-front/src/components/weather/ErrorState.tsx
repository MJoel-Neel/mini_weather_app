import { CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/hooks/useI18n';
import type { MessageKey } from '@/lib/i18n';
import type { ClientErrorCode } from '@/api/client';

export function ErrorState({ code, onRetry, retrying }: { code: ClientErrorCode; onRetry: () => void; retrying?: boolean }) {
  const { t } = useI18n();
  const key = `error.${code}` as MessageKey;
  return (
    <section role="alert" className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 rounded-lg bg-card p-8 text-center shadow">
      <CloudOff size={48} strokeWidth={1} className="text-muted-foreground" aria-hidden="true" />
      <h1 className="text-xl font-semibold">{t('error.title')}</h1>
      <p className="text-muted-foreground">{t(key)}</p>
      {code !== 'config' && (
        <Button onClick={onRetry} disabled={retrying}>
          {t('error.retry')}
        </Button>
      )}
    </section>
  );
}
