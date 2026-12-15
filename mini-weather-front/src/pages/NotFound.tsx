import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { useI18n } from '@/hooks/useI18n';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import notFoundArt from '@/assets/404/404.svg';

export default function NotFound() {
  const { t } = useI18n();
  useDocumentMeta({ title: `${t('meta.notFound.title')} · Mini Weather`, noindex: true });
  return (
    <section className="mx-auto mt-6 flex max-w-md flex-col items-center gap-4 text-center">
      <img src={notFoundArt} alt="" aria-hidden="true" width={320} height={320} className="size-56 sm:size-72" />
      <h1 className="text-2xl font-bold">{t('notFound.title')}</h1>
      <p className="text-muted-foreground">{t('notFound.text')}</p>
      <Link to="/" className={buttonVariants({ size: 'lg' })}>{t('notFound.back')}</Link>
    </section>
  );
}
