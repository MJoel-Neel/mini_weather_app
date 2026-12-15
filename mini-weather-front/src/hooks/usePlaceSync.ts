import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAppStore } from '@/store/useAppStore';
import { placeFromSearch, placeToSearch } from '@/lib/place';
import { useQueryClient } from '@tanstack/react-query';
import { geocodeQuery } from '@/api/queries';

/**
 * - Au démarrage, un lieu présent dans l'URL (?p=lat,lon) prime sur le lieu enregistré.
 * - Ensuite l'URL suit le lieu sélectionné (liens partageables, SEO).
 * - Migre l'ancienne ville texte (stockage v1) en la re-géocodant une fois.
 */
export function usePlaceSync() {
  const location = useLocation();
  const navigate = useNavigate();
  const place = useAppStore((s) => s.place);
  const setPlace = useAppStore((s) => s.setPlace);
  const legacyCity = useAppStore((s) => s.legacyCity);
  const clearLegacyCity = useAppStore((s) => s.clearLegacyCity);
  const lang = useAppStore((s) => s.lang);
  const queryClient = useQueryClient();
  const initialSearch = useRef(location.search);
  const readUrl = useRef(true);

  // 1) lieu d'URL → store (une seule fois)
  useEffect(() => {
    if (!readUrl.current) return;
    readUrl.current = false;
    const fromUrl = placeFromSearch(initialSearch.current);
    if (fromUrl) setPlace(fromUrl);
  }, [setPlace]);

  // 2) store → URL
  useEffect(() => {
    if (readUrl.current) return;
    const wanted = placeToSearch(place);
    if (wanted !== location.search && (place || location.search)) {
      navigate({ pathname: location.pathname, search: wanted }, { replace: true });
    }
  }, [place, location.pathname, location.search, navigate]);

  // 3) migration de l'ancienne ville
  useEffect(() => {
    if (!legacyCity || place) return;
    let cancelled = false;
    queryClient
      .fetchQuery(geocodeQuery(legacyCity, lang))
      .then((res) => {
        if (cancelled) return;
        const first = res.data[0];
        if (first) setPlace(first);
        else clearLegacyCity();
      })
      .catch(() => {
        if (!cancelled) clearLegacyCity();
      });
    return () => {
      cancelled = true;
    };
  }, [legacyCity, place, lang, queryClient, setPlace, clearLegacyCity]);
}
