import { useI18n } from '@/hooks/useI18n';

export function Footer() {
  const { t } = useI18n();
  const [before, after] = t('footer.data', { link: '\u0000' }).split('\u0000');
  return (
    <footer className="mt-12 bg-card py-6 pb-24 text-center text-xs text-muted-foreground shadow-2xl md:pb-6">
      <p>
        {before}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">
          Open-Meteo.com
        </a>
        {after}
      </p>
      <p className="mt-1">{t('footer.note')}</p>
    </footer>
  );
}
