/** Icônes et fonds par code météo WMO. Les fichiers sont dans /public. */

const ICONS_DAY: Record<number, string> = {
  0: 'clear-day', 1: 'mostly-clear-day', 2: 'partly-cloudy-day', 3: 'overcast-day',
  45: 'extreme-day-fog', 48: 'rime-fog',
  51: 'mostly-clear-day-drizzle', 53: 'overcast-day-drizzle', 55: 'extreme-day-drizzle', 56: 'sleet', 57: 'sleet',
  61: 'partly-cloudy-day-rain', 63: 'overcast-day-rain', 65: 'extreme-day-rain', 66: 'sleet', 67: 'sleet',
  71: 'partly-cloudy-day-snow', 73: 'overcast-day-snow', 75: 'extreme-day-snow', 77: 'snow-grains',
  80: 'mostly-clear-day-rain', 81: 'mostly-clear-day-rain', 82: 'extreme-day-rain',
  85: 'mostly-clear-day-snow', 86: 'mostly-clear-day-snow',
  95: 'thunderstorms-day', 96: 'thunderstorms-day-hail', 97: 'thunderstorms-day-hail',
  98: 'thunderstorms-extreme-day-hail', 99: 'thunderstorms-extreme-day-hail',
};

const ICONS_NIGHT: Record<number, string> = {
  0: 'clear-night', 1: 'mostly-clear-night', 2: 'partly-cloudy-night', 3: 'overcast-night',
  45: 'extreme-night-fog', 48: 'rime-fog',
  51: 'mostly-clear-night-drizzle', 53: 'overcast-night-drizzle', 55: 'extreme-night-drizzle', 56: 'sleet', 57: 'sleet',
  61: 'partly-cloudy-night-rain', 63: 'overcast-night-rain', 65: 'extreme-night-rain', 66: 'sleet', 67: 'sleet',
  71: 'partly-cloudy-night-snow', 73: 'overcast-night-snow', 75: 'extreme-night-snow', 77: 'snow-grains',
  80: 'mostly-clear-night-rain', 81: 'mostly-clear-night-rain', 82: 'extreme-night-rain',
  85: 'mostly-clear-night-snow', 86: 'mostly-clear-night-snow',
  95: 'thunderstorms-night', 96: 'thunderstorms-night-hail', 97: 'thunderstorms-night-hail',
  98: 'thunderstorms-extreme-night-hail', 99: 'thunderstorms-extreme-night-hail',
};

export function getWeatherIconPath(code: number, isDay: boolean | number = true): string {
  const day = isDay === true || isDay === 1;
  return day
    ? `/icons/day/${ICONS_DAY[code] ?? 'clear-day'}.svg`
    : `/icons/night/${ICONS_NIGHT[code] ?? 'clear-night'}.svg`;
}

type Kind = 'clear' | 'mostlyClear' | 'partly' | 'overcast' | 'fog' | 'rime' | 'rain' | 'snow' | 'storm';

function kindOf(code: number): Kind {
  if (code === 0) return 'clear';
  if (code === 1) return 'mostlyClear';
  if (code === 2) return 'partly';
  if (code === 3) return 'overcast';
  if (code === 45) return 'fog';
  if (code === 48) return 'rime';
  if (code === 56 || code === 57 || code === 66 || code === 67) return 'snow';
  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'clear';
}

const BG_DAY: Record<Kind, string> = {
  clear: 'clear-sky-day.svg', mostlyClear: 'mostly-clear-day.svg', partly: 'partly-cloudy-day.svg',
  overcast: 'overcast-day.webp', fog: 'fog-day.svg', rime: 'fog.avif', rain: 'rain-day.avif',
  snow: 'snow.svg', storm: 'thunderstorm.avif',
};
const BG_NIGHT: Record<Kind, string> = {
  clear: 'clear-sky-night.svg', mostlyClear: 'partly-cloudy-night.svg', partly: 'partly-cloudy-night.svg',
  overcast: 'partly-cloudy-night.svg', fog: 'fog-night.svg', rime: 'fog.avif', rain: 'rain-night.svg',
  snow: 'snow.svg', storm: 'thunderstorm.avif',
};

export function getWeatherBackgroundPath(code: number, isDay: boolean | number = true): string {
  const day = isDay === true || isDay === 1;
  const kind = kindOf(code);
  return day ? `/background/day/${BG_DAY[kind]}` : `/background/night/${BG_NIGHT[kind]}`;
}

/** Emoji déterministe (pas de Math.random) pour les cartes compactes. */
export function weatherEmoji(code: number, isDay: boolean | number = true): string {
  const day = isDay === true || isDay === 1;
  switch (kindOf(code)) {
    case 'clear': return day ? '☀️' : '🌙';
    case 'mostlyClear': return day ? '🌤️' : '🌙';
    case 'partly': return day ? '⛅' : '☁️';
    case 'overcast': return '☁️';
    case 'fog':
    case 'rime': return '🌫️';
    case 'rain': return '🌧️';
    case 'snow': return '❄️';
    case 'storm': return '⛈️';
  }
}
