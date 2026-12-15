import { LocateFixed, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/hooks/useI18n';
import { useGeolocation } from '@/hooks/useGeolocation';
import { QUICK_PLACES } from '@/lib/place';
import { useAppStore } from '@/store/useAppStore';
import { useUiStore } from '@/store/useUiStore';

export function Welcome() {
  const { t } = useI18n();
  const setPlace = useAppStore((s) => s.setPlace);
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const geo = useGeolocation();

  return (
    <section className="mx-auto mt-10 max-w-xl text-center">
      <h1 className="text-3xl font-bold tracking-tight">{t('welcome.title')}</h1>
      <p className="mt-2 text-muted-foreground">{t('welcome.text')}</p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={() => setSearchOpen(true)}>
          <Search aria-hidden="true" />
          {t('search.open')}
        </Button>
        <Button size="lg" variant="secondary" onClick={() => geo.locate()} disabled={geo.status === 'loading'}>
          <LocateFixed aria-hidden="true" />
          {geo.status === 'loading' ? t('geo.loading') : t('search.locate')}
        </Button>
      </div>
      {geo.errorKey && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {t(geo.errorKey)}
        </p>
      )}

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('welcome.quick')}</h2>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {QUICK_PLACES.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setPlace(p)}
              className="rounded-full bg-card px-4 py-2 font-medium shadow-sm transition-colors hover:bg-secondary hover:text-primary"
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
