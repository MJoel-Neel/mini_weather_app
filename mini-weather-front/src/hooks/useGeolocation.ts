import { useCallback, useState } from 'react';
import type { Place } from '@shared/api';
import { useAppStore } from '@/store/useAppStore';
import type { MessageKey } from '@/lib/i18n';

export type GeoStatus = 'idle' | 'loading' | 'error';

export function useGeolocation() {
  const setPlace = useAppStore((s) => s.setPlace);
  const [status, setStatus] = useState<GeoStatus>('idle');
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);

  const locate = useCallback(
    (onDone?: () => void) => {
      if (!('geolocation' in navigator)) {
        setStatus('error');
        setErrorKey('geo.unsupported');
        return;
      }
      setStatus('loading');
      setErrorKey(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const place: Place = {
            id: `geo:${pos.coords.latitude.toFixed(2)},${pos.coords.longitude.toFixed(2)}`,
            name: '',
            latitude: Number(pos.coords.latitude.toFixed(4)),
            longitude: Number(pos.coords.longitude.toFixed(4)),
            isGeolocated: true,
          };
          setPlace(place);
          setStatus('idle');
          onDone?.();
        },
        (err) => {
          setStatus('error');
          setErrorKey(err.code === err.PERMISSION_DENIED ? 'geo.denied' : 'geo.unavailable');
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 },
      );
    },
    [setPlace],
  );

  return { status, errorKey, locate };
}
