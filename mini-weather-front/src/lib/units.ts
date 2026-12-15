export type TempUnit = 'c' | 'f';
export type SpeedUnit = 'kmh' | 'mph';

export const cToF = (c: number): number => (c * 9) / 5 + 32;
export const kmhToMph = (k: number): number => k / 1.609344;

export function convertTemp(celsius: number, unit: TempUnit): number {
  return unit === 'f' ? cToF(celsius) : celsius;
}

export function convertSpeed(kmh: number, unit: SpeedUnit): number {
  return unit === 'mph' ? kmhToMph(kmh) : kmh;
}

export function formatTemp(celsius: number | null | undefined, unit: TempUnit): string {
  if (celsius == null || Number.isNaN(celsius)) return '–';
  // Évite « -0° ».
  const value = Math.round(convertTemp(celsius, unit));
  return `${value === 0 ? 0 : value}°`;
}

export function formatSpeed(kmh: number | null | undefined, unit: SpeedUnit): string {
  if (kmh == null || Number.isNaN(kmh)) return '–';
  return `${Math.round(convertSpeed(kmh, unit))} ${unit === 'mph' ? 'mph' : 'km/h'}`;
}

export function formatMm(mm: number | null | undefined): string {
  if (mm == null || Number.isNaN(mm)) return '–';
  return `${mm >= 10 ? Math.round(mm) : Math.round(mm * 10) / 10} mm`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '–';
  return `${Math.round(value)} %`;
}

/** Points cardinaux à partir d'un cap en degrés. */
export function windDirectionKey(deg: number): 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw' {
  const keys = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;
  return keys[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
