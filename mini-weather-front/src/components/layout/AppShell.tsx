import { useEffect } from 'react';
import { Outlet } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
import { OfflineBanner } from './StatusBanner';
import { SearchDialog } from '@/components/search/SearchDialog';
import { SettingsDialog } from '@/components/settings/SettingsDialog';
import { useI18n } from '@/hooks/useI18n';
import { useTheme } from '@/hooks/useTheme';
import { usePlaceSync } from '@/hooks/usePlaceSync';
import { useReverseGeocode } from '@/hooks/useReverseGeocode';
import { useUiStore } from '@/store/useUiStore';

export function AppShell() {
  const { t, lang } = useI18n();
  useTheme();
  usePlaceSync();
  useReverseGeocode();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Ctrl/⌘ + K ouvre la recherche
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        useUiStore.getState().setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col text-sm">
      <a href="#contenu" className="sr-only z-[70] rounded bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        {t('nav.skip')}
      </a>
      <OfflineBanner />
      <Header />
      <main id="contenu" className="mx-auto mt-20 w-[94%] max-w-250 flex-1">
        <Outlet />
      </main>
      <Footer />
      <SearchDialog />
      <SettingsDialog />
    </div>
  );
}
