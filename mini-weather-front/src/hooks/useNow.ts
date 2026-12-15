import { useEffect, useMemo, useState } from 'react';
import { nowInZone } from '@/lib/time';

/** Heure locale du lieu ("YYYY-MM-DDTHH:mm"), recalculée chaque minute. */
export function useNowInZone(timeZone: string): string {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);
  // `tick` force le recalcul à chaque minute
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => nowInZone(timeZone), [timeZone, tick]);
}
