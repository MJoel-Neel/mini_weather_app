import { diffMinutes, minutesOfDay, dateOf } from './time';

export interface SunInfo {
  /** Durée du jour en minutes (0 si pas de lever/coucher : nuit ou jour polaire). */
  dayLengthMinutes: number;
  /** 'before' | 'during' | 'after' pour le jour affiché par rapport à maintenant. */
  phase: 'before' | 'during' | 'after' | 'future' | 'past';
  /** Avancement 0..1 du soleil entre lever et coucher (0 avant, 1 après). */
  progress: number;
}

export function getSunInfo(sunrise: string | undefined, sunset: string | undefined, nowLocal: string): SunInfo | null {
  if (!sunrise || !sunset) return null;
  const length = diffMinutes(sunrise, sunset);
  if (length <= 0) return null;
  const today = dateOf(nowLocal);
  const day = dateOf(sunrise);
  if (day > today) return { dayLengthMinutes: length, phase: 'future', progress: 0 };
  if (day < today) return { dayLengthMinutes: length, phase: 'past', progress: 1 };
  const now = minutesOfDay(nowLocal);
  const rise = minutesOfDay(sunrise);
  const set = minutesOfDay(sunset);
  if (now < rise) return { dayLengthMinutes: length, phase: 'before', progress: 0 };
  if (now > set) return { dayLengthMinutes: length, phase: 'after', progress: 1 };
  return { dayLengthMinutes: length, phase: 'during', progress: (now - rise) / (set - rise) };
}

export type UvLevel = 'low' | 'moderate' | 'high' | 'veryHigh' | 'extreme';

export function uvLevel(uv: number): UvLevel {
  if (uv < 3) return 'low';
  if (uv < 6) return 'moderate';
  if (uv < 8) return 'high';
  if (uv < 11) return 'veryHigh';
  return 'extreme';
}
