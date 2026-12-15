import { WifiOff } from 'lucide-react';
import { useOnline } from '@/hooks/useOnline';
import { useI18n } from '@/hooks/useI18n';

export function OfflineBanner() {
  const online = useOnline();
  const { t } = useI18n();
  if (online) return null;
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-destructive px-3 py-1 text-xs font-medium text-destructive-foreground">
      <WifiOff size={14} aria-hidden="true" />
      {t('status.offline')}
    </div>
  );
}
