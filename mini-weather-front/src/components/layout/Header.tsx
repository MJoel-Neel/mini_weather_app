import { Link, NavLink, useLocation } from 'react-router';
import { CalendarDays, Clock, Home, Moon, Search, Settings, Sun } from 'lucide-react';
import { Kbd } from '@/components/ui/kbd';
import { useI18n } from '@/hooks/useI18n';
import { useIsDark } from '@/hooks/useIsDark';
import { useAppStore } from '@/store/useAppStore';
import { useUiStore } from '@/store/useUiStore';
import type { MessageKey } from '@/lib/i18n';

const LINKS: { to: string; key: MessageKey; icon: typeof Home; end?: boolean }[] = [
  { to: '/', key: 'nav.home', icon: Home, end: true },
  { to: '/weather/today', key: 'nav.today', icon: Sun },
  { to: '/weather/hourly', key: 'nav.hourly', icon: Clock },
  { to: '/weather/daily', key: 'nav.daily', icon: CalendarDays },
];

export function Header() {
  const { t } = useI18n();
  const { search } = useLocation();
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const setSettingsOpen = useUiStore((s) => s.setSettingsOpen);
  const setTheme = useAppStore((s) => s.setTheme);
  const isDark = useIsDark();

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:text-primary ${
      isActive ? 'bg-secondary text-primary' : 'text-foreground/80'
    }`;

  return (
    <header className="fixed top-3 z-50 w-full">
      <div className="mx-auto flex w-[94%] max-w-250 items-center justify-between gap-2 rounded-full bg-card/80 px-4 py-1.5 shadow-md backdrop-blur-2xl">
        <Link to={{ pathname: '/', search }} className="flex items-center gap-2 rounded-full font-bold" aria-label={t('app.name')}>
          <img src="/favicon.svg" alt="" width={28} height={28} className="size-7 rounded-lg" />
          <span className="text-base tracking-tight">{t('app.name')}</span>
        </Link>

        <nav aria-label={t('nav.label')} className="hidden items-center gap-1 md:flex">
          {LINKS.map(({ to, key, icon: Icon, end }) => (
            <NavLink key={to} to={{ pathname: to, search }} end={end} className={link}>
              <Icon strokeWidth={1.5} size={15} aria-hidden="true" />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t('search.open')}
            className="flex items-center gap-2 rounded-full p-2 transition-colors hover:bg-secondary"
          >
            <Search strokeWidth={1.5} size={18} aria-hidden="true" />
            <Kbd className="hidden lg:inline-flex">{t('search.shortcut')}</Kbd>
          </button>
          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? t('theme.toLight') : t('theme.toDark')}
            title={isDark ? t('theme.toLight') : t('theme.toDark')}
            className="rounded-full p-2 transition-colors hover:bg-secondary"
          >
            {isDark ? <Sun strokeWidth={1.5} size={18} aria-hidden="true" /> : <Moon strokeWidth={1.5} size={18} aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t('settings.open')}
            className="rounded-full p-2 transition-colors hover:bg-secondary"
          >
            <Settings strokeWidth={1.5} size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Navigation mobile : barre fixe en bas d'écran */}
      <nav
        aria-label={t('nav.label')}
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgb(0_0_0/0.08)] backdrop-blur md:hidden"
      >
        {LINKS.map(({ to, key, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={{ pathname: to, search }}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`
            }
          >
            <Icon strokeWidth={1.5} size={20} aria-hidden="true" />
            {t(key)}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
