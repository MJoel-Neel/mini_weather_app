import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reverseQuery } from '@/api/queries';
import { useAppStore } from '@/store/useAppStore';

/**
 * Pour une position GPS sans nom, demande le nom du lieu (ville, région, pays) et
 * l'ajoute à la position. Si rien n'est trouvé, la position reste « Ma position ».
 */
export function useReverseGeocode() {
  const place = useAppStore((s) => s.place);
  const lang = useAppStore((s) => s.lang);
  const enrich = useAppStore((s) => s.enrichGeolocatedPlace);
  const needed = Boolean(place?.isGeolocated && !place.name);
  const query = useQuery(reverseQuery(place ?? { latitude: 0, longitude: 0 }, lang, needed));
  const data = query.data?.data;

  useEffect(() => {
    if (needed && place && data) {
      enrich(place.id, {
        name: data.name,
        ...(data.admin1 ? { admin1: data.admin1 } : {}),
        ...(data.country ? { country: data.country } : {}),
        ...(data.countryCode ? { countryCode: data.countryCode } : {}),
      });
    }
  }, [needed, place, data, enrich]);
}
