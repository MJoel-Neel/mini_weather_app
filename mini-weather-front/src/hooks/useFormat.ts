import { useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { formatSpeed, formatTemp } from '@/lib/units';
import { formatClock } from '@/lib/time';

/** Fonctions de mise en forme qui suivent les préférences de l'utilisateur. */
export function useFormat() {
  const tempUnit = useAppStore((s) => s.tempUnit);
  const speedUnit = useAppStore((s) => s.speedUnit);
  const hour12 = useAppStore((s) => s.hour12);
  const temp = useCallback((c: number | null | undefined) => formatTemp(c, tempUnit), [tempUnit]);
  const speed = useCallback((k: number | null | undefined) => formatSpeed(k, speedUnit), [speedUnit]);
  const clock = useCallback((local: string) => formatClock(local, hour12), [hour12]);
  return { temp, speed, clock, tempUnit };
}
