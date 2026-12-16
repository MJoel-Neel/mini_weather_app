import { useState } from 'react';
import { Link2, LocateFixed, RefreshCw, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/hooks/useI18n';
import { useFormat } from '@/hooks/useFormat';
import { useWeather } from '@/hooks/useWeather';
import { placeSubtitle, placeTitle } from '@/lib/place';
import { useAppStore } from '@/store/useAppStore';

export function PlaceHeader({ heading }: { heading?: string }) {
  const { t } = useI18n();
  const { clock } = useFormat();
  const { place, stale, fetchedAt, isFetching, refetch, forecast } = useWeather();
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const [copied, setCopied] = useState(false);
  const isFav = favorites.some((f) => f.id === place.id);
  const canShare = !place.isGeolocated;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* presse-papiers indisponible : rien à faire */
    }
  };

  // heure de récupération exprimée dans le fuseau du lieu
  const updated = new Intl.DateTimeFormat('en-CA', { timeZone: forecast.timezone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(fetchedAt))
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  const updatedLocal = `${updated.year}-${updated.month}-${updated.day}T${updated.hour === '24' ? '00' : updated.hour}:${updated.minute}`;

  return (
    <div className="mb-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold tracking-tight">{heading ?? placeTitle(place, t('place.myPosition'))}</h1>
          <p className="flex items-center gap-1.5 truncate text-muted-foreground">
            {place.isGeolocated && place.name && !heading && <LocateFixed size={14} aria-label={t('place.myPosition')} className="shrink-0 text-primary" />}
            <span className="truncate">{heading ? placeTitle(place, t('place.myPosition')) : placeSubtitle(place)}</span>
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => toggleFavorite(place)} aria-pressed={isFav} aria-label={isFav ? t('place.removeFavorite') : t('place.addFavorite')} title={isFav ? t('place.removeFavorite') : t('place.addFavorite')}>
            <Star className={isFav ? 'fill-current text-primary' : ''} />
          </Button>
          {canShare && (
            <Button variant="ghost" size="icon" onClick={share} aria-label={t('place.share')} title={copied ? t('place.shared') : t('place.share')}>
              <Link2 />
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={refetch} disabled={isFetching} aria-label={isFetching ? t('status.refreshing') : t('status.refresh')} title={t('status.refresh')}>
            <RefreshCw className={isFetching ? 'animate-spin' : ''} />
          </Button>
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground" role="status">
        {copied ? t('place.shared') : t('status.updated', { time: clock(updatedLocal) })}
      </p>
      {stale && (
        <p role="status" className="mt-2 rounded-lg bg-secondary px-3 py-2 text-xs text-secondary-foreground">
          {t('status.stale', { time: clock(updatedLocal) })}
        </p>
      )}
    </div>
  );
}
