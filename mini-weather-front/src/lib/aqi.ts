export type AqiLevel = 'good' | 'fair' | 'moderate' | 'poor' | 'veryPoor' | 'extremelyPoor';

/** Indice européen (EAQI) : bornes de l'Agence européenne pour l'environnement. */
export function aqiLevel(value: number): AqiLevel {
  if (value <= 20) return 'good';
  if (value <= 40) return 'fair';
  if (value <= 60) return 'moderate';
  if (value <= 80) return 'poor';
  if (value <= 100) return 'veryPoor';
  return 'extremelyPoor';
}

export const AQI_COLORS: Record<AqiLevel, string> = {
  good: '#2f9e6e',
  fair: '#7cb342',
  moderate: '#d9a400',
  poor: '#e8590c',
  veryPoor: '#c92a2a',
  extremelyPoor: '#7b1fa2',
};
