import { useEffect, useId, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Place } from '@shared/api';
import { Globe, LocateFixed, MapPin, Search, Star } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { geocodeQuery } from '@/api/queries';
import { useDebounce } from '@/hooks/useDebounce';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useI18n } from '@/hooks/useI18n';
import { placeSubtitle } from '@/lib/place';
import { useAppStore } from '@/store/useAppStore';
import { useUiStore } from '@/store/useUiStore';

function PlaceRow({ place, onPick, favorite }: { place: Place; onPick: (p: Place) => void; favorite?: boolean }) {
  const { t } = useI18n();
  return (
    <li>
      <button
        type="button"
        onClick={() => onPick(place)}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
      >
        {place.isCountry ? <Globe size={18} strokeWidth={1.5} aria-hidden="true" /> : favorite ? <Star size={18} strokeWidth={1.5} aria-hidden="true" /> : <MapPin size={18} strokeWidth={1.5} aria-hidden="true" />}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{place.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{placeSubtitle(place)}</span>
        </span>
        {place.isCountry && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">{t('search.country')}</span>}
      </button>
    </li>
  );
}

/** Contenu monté seulement quand la boîte est ouverte : l'état local repart donc à zéro à chaque ouverture. */
function SearchContent({ close }: { close: () => void }) {
  const setOpen = (open: boolean) => { if (!open) close(); };
  const { t, lang } = useI18n();
  const setPlace = useAppStore((s) => s.setPlace);
  const favorites = useAppStore((s) => s.favorites);
  const recents = useAppStore((s) => s.recents);
  const [input, setInput] = useState('');
  const debounced = useDebounce(input, 350);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const geo = useGeolocation();

  const query = useQuery(geocodeQuery(debounced, lang));
  const typed = input.trim().length >= 2;
  const waiting = typed && (input.trim() !== debounced.trim() || query.isFetching);

  useEffect(() => {
    // laisse le <dialog> s'ouvrir avant de donner le focus
    const id = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(id);
  }, []);

  const pick = (place: Place) => {
    setPlace(place);
    setOpen(false);
  };

  const results = typed && debounced.trim().length >= 2 ? query.data?.data ?? [] : [];

  return (
    <>
      <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 focus-within:ring-2 focus-within:ring-ring">
        <Search size={18} strokeWidth={1.5} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('search.placeholder')}
          aria-label={t('search.title')}
          aria-controls={listId}
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </div>

      <button
        type="button"
        onClick={() => geo.locate(() => setOpen(false))}
        disabled={geo.status === 'loading'}
        className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left font-medium text-primary transition-colors hover:bg-secondary disabled:opacity-60"
      >
        <LocateFixed size={18} strokeWidth={1.5} aria-hidden="true" />
        {geo.status === 'loading' ? t('geo.loading') : t('search.locate')}
      </button>
      {geo.errorKey && (
        <p role="alert" className="px-3 pb-1 text-xs text-destructive">
          {t(geo.errorKey)}
        </p>
      )}

      <div id={listId} aria-live="polite" className="mt-2">
        {!typed && (
          <>
            {input.length > 0 && <p className="px-3 py-2 text-muted-foreground">{t('search.minChars')}</p>}
            {favorites.length > 0 && (
              <section className="mt-2">
                <h3 className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('search.favorites')}</h3>
                <ul>{favorites.map((p) => <PlaceRow key={p.id} place={p} onPick={pick} favorite />)}</ul>
              </section>
            )}
            {recents.length > 0 && (
              <section className="mt-2">
                <h3 className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t('search.recents')}</h3>
                <ul>{recents.map((p) => <PlaceRow key={p.id} place={p} onPick={pick} />)}</ul>
              </section>
            )}
          </>
        )}

        {typed && waiting && results.length === 0 && <p className="px-3 py-2 text-muted-foreground">{t('search.loading')}</p>}
        {typed && query.isError && !waiting && (
          <p role="alert" className="px-3 py-2 text-destructive">
            {t('search.error')}
          </p>
        )}
        {typed && !waiting && query.isSuccess && results.length === 0 && (
          <p className="px-3 py-2 text-muted-foreground">{t('search.noResult', { q: debounced.trim() })}</p>
        )}
        {results.length > 0 && (
          <ul>
            {results.map((p) => (
              <PlaceRow key={p.id} place={p} onPick={pick} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export function SearchDialog() {
  const open = useUiStore((s) => s.searchOpen);
  const setOpen = useUiStore((s) => s.setSearchOpen);
  const { t } = useI18n();
  return (
    <Modal open={open} onClose={() => setOpen(false)} title={t('search.title')} closeLabel={t('search.close')}>
      <SearchContent close={() => setOpen(false)} />
    </Modal>
  );
}
