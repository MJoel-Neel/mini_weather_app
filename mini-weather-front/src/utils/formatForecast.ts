type ArrayValues<T> = {
  [K in keyof T]: T[K] extends (infer U)[] ? U : never;
};

export function formatForecast<T extends Record<keyof T, any[]>>(
  tableLength: number,
  tableData: T
): ArrayValues<T>[] {
  return Array.from({ length: tableLength }, (_, i) => {
    const row: any = {};
    for (const key of Object.keys(tableData) as (keyof T)[]) {
      row[key] = tableData[key][i];
    }
    return row as ArrayValues<T>;
  });
}

const splitDate = (date: string): string => {
  return date.split('T')[0]
}

export function splitHourlyForecastByDay<T>(
  weatherData: ArrayValues<T>[]
): Record<string, ArrayValues<T>[]> {
  let cleanedWeatherData: Record<string, ArrayValues<T>[]> = {};
  let initialDate = 'time' in weatherData[0] ? splitDate(weatherData[0].time as string) : ''
  let rawValue: any[] = [];

  weatherData.map(D => {
    const time = 'time' in D ? splitDate(D.time as string) : ''
    if (!time) return
    if (time === initialDate) {
      rawValue.push(D)
      cleanedWeatherData[initialDate] = rawValue;
      return;
    }
    if (time !== initialDate) {
      rawValue = [];
      initialDate = time
      rawValue.push(D)
      cleanedWeatherData[initialDate] = rawValue;

      return;

    }
  })

  return cleanedWeatherData
}

export function formatDate(date: string) {
  const rawDate = new Date().getTime()
  const today = new Date(rawDate).toISOString().split('T')[0];
  const initialDate = new Date(today).getTime()
  const currentDate = new Date(date).getTime()
  const basedValue = ((initialDate - currentDate) / 1000 / 60 / 60 / 24)
  let value: string = '';
  value = new Date(date).toDateString().split(' ')[0]
  if (basedValue === 1) value = 'Yesterday';
  if (basedValue === 0) value = 'Today';
  return { date: date, label: value }
}

export function getTime(date: string) {
  if (/^\d\d:\d\d$/.test(date)) {
    const newDate = '2000-01-01T' + date;
    return new Date(newDate).toLocaleString('en-US', { timeStyle: 'short' }).replace(/:00/g, '')
  }
  return new Date(date).toLocaleString('en-US', { timeStyle: 'short' }).replace(/:00/g, '')
}

export function formatWeatherDateWithArray<T extends Record<keyof T, any[]>>(weatherData: T) {
  const weatherDataKeys = Object.keys(weatherData)
  const weatherDataValuesMinLength = Math.min(...weatherDataKeys.map((key) => {
    return weatherData[key as keyof T].length
  }));
  return splitHourlyForecastByDay<T>(formatForecast<T>(weatherDataValuesMinLength, weatherData));
}





export function getNext24Hours<T>(
  weatherData: Record<string, ArrayValues<T>[]>
) {
  const today = new Date().toLocaleDateString('en-CA')
  const tomorrow = new Date(Date.now() + (1000 * 60 * 60 * 24)).toLocaleDateString('en-CA')

  const todayForecast = weatherData[today]
  const tomorrowForecast = weatherData[tomorrow]
  const next48Hours = [...todayForecast, ...tomorrowForecast];

  const hours = new Date().getHours();
  const minutes = new Date().getMinutes()

  const cleanedToday = (today + 'T' + hours + ':' + minutes).replace(/:\d+/, ':00');

  const todayIndex = next48Hours.findIndex((F: any) => F.time === cleanedToday)
  let next24Hours = next48Hours;


  if (todayIndex !== -1) {
    const sliceStart = todayIndex + 1
    const sliceEnd = sliceStart + 24
    next24Hours = next48Hours.slice(sliceStart, sliceEnd);
  }

  return next24Hours;
}



interface WeatherInfo {
  emoji: string;
  label: string;
  description: string;
  altEmojis: string[];
}
const weatherMap: Record<number, WeatherInfo> = {
  0: {
    emoji: '☀️',
    label: 'Clear Sky',
    description: 'No clouds, completely clear sky',
    altEmojis: ['🌞', '☀️']
  },
  1: {
    emoji: '🌤️',
    label: 'Mainly Clear',
    description: 'Mostly clear with some clouds',
    altEmojis: ['⛅', '☀️']
  },
  2: {
    emoji: '⛅',
    label: 'Partly Cloudy',
    description: 'Partly cloudy with some sun',
    altEmojis: ['🌤️', '🌥️']
  },
  3: {
    emoji: '☁️',
    label: 'Overcast',
    description: 'Completely cloudy, no sun',
    altEmojis: ['🌥️', '☁️']
  },
  45: {
    emoji: '🌫️',
    label: 'Fog',
    description: 'Foggy conditions with reduced visibility',
    altEmojis: ['🌁', '🌫️']
  },
  48: {
    emoji: '🌫️',
    label: 'Rime Fog',
    description: 'Fog with depositing rime ice',
    altEmojis: ['❄️', '🌫️']
  },
  51: {
    emoji: '🌦️',
    label: 'Light Drizzle',
    description: 'Light drizzle with fine rain drops',
    altEmojis: ['💧', '☔']
  },
  53: {
    emoji: '🌦️',
    label: 'Moderate Drizzle',
    description: 'Moderate drizzle with steady light rain',
    altEmojis: ['💧', '🌧️']
  },
  55: {
    emoji: '🌦️',
    label: 'Dense Drizzle',
    description: 'Heavy drizzle with dense light rain',
    altEmojis: ['🌧️', '☔']
  },
  56: {
    emoji: '🌧️',
    label: 'Light Freezing Drizzle',
    description: 'Light freezing drizzle that can create ice',
    altEmojis: ['❄️', '💧']
  },
  57: {
    emoji: '🌧️',
    label: 'Dense Freezing Drizzle',
    description: 'Heavy freezing drizzle with ice formation',
    altEmojis: ['❄️', '🌧️']
  },
  61: {
    emoji: '🌧️',
    label: 'Light Rain',
    description: 'Slight rain with light precipitation',
    altEmojis: ['☔', '💧']
  },
  63: {
    emoji: '🌧️',
    label: 'Moderate Rain',
    description: 'Moderate rain with steady precipitation',
    altEmojis: ['☔', '🌧️']
  },
  65: {
    emoji: '🌧️',
    label: 'Heavy Rain',
    description: 'Heavy rain with intense precipitation',
    altEmojis: ['🌧️', '⛈️']
  },
  66: {
    emoji: '🌧️',
    label: 'Light Freezing Rain',
    description: 'Light freezing rain that freezes on contact',
    altEmojis: ['❄️', '💧']
  },
  67: {
    emoji: '🌧️',
    label: 'Heavy Freezing Rain',
    description: 'Heavy freezing rain with significant ice accumulation',
    altEmojis: ['❄️', '🌧️']
  },
  71: {
    emoji: '❄️',
    label: 'Light Snow',
    description: 'Light snowfall with light accumulation',
    altEmojis: ['🌨️', '☃️']
  },
  73: {
    emoji: '❄️',
    label: 'Moderate Snow',
    description: 'Moderate snowfall with steady accumulation',
    altEmojis: ['🌨️', '☃️']
  },
  75: {
    emoji: '❄️',
    label: 'Heavy Snow',
    description: 'Heavy snowfall with significant accumulation',
    altEmojis: ['🌨️', '☃️']
  },
  77: {
    emoji: '🌨️',
    label: 'Snow Grains',
    description: 'Fine snow grains with light precipitation',
    altEmojis: ['❄️', '☃️']
  },
  80: {
    emoji: '🌧️',
    label: 'Light Rain Showers',
    description: 'Light rain showers with brief precipitation',
    altEmojis: ['☔', '🌦️']
  },
  81: {
    emoji: '🌧️',
    label: 'Moderate Rain Showers',
    description: 'Moderate rain showers with steady bursts',
    altEmojis: ['🌧️', '☔']
  },
  82: {
    emoji: '🌧️',
    label: 'Heavy Rain Showers',
    description: 'Heavy rain showers with intense bursts',
    altEmojis: ['⛈️', '🌧️']
  },
  85: {
    emoji: '🌨️',
    label: 'Light Snow Showers',
    description: 'Light snow showers with brief snowfall',
    altEmojis: ['❄️', '☃️']
  },
  86: {
    emoji: '🌨️',
    label: 'Heavy Snow Showers',
    description: 'Heavy snow showers with intense snowfall',
    altEmojis: ['❄️', '🌨️']
  },
  95: {
    emoji: '⛈️',
    label: 'Thunderstorm',
    description: 'Thunderstorm with lightning and thunder',
    altEmojis: ['🌩️', '⚡']
  },
  96: {
    emoji: '⛈️',
    label: 'Thunderstorm with Hail',
    description: 'Thunderstorm with slight hail',
    altEmojis: ['🌩️', '⚡', '🧊']
  },
  97: {
    emoji: '⛈️',
    label: 'Thunderstorm with Hail',
    description: 'Thunderstorm with moderate hail',
    altEmojis: ['🌩️', '⚡', '🧊']
  },
  98: {
    emoji: '⛈️',
    label: 'Thunderstorm with Hail',
    description: 'Thunderstorm with heavy hail',
    altEmojis: ['🌩️', '⚡', '🧊']
  },
  99: {
    emoji: '⛈️',
    label: 'Thunderstorm with Hail',
    description: 'Thunderstorm with heavy hail and severe weather',
    altEmojis: ['🌩️', '⚡', '🧊']
  }
};

export function getWeatherIcon(weatherCode: number): string {
  return weatherMap[weatherCode]?.emoji || '🌈';
}

export function getWeatherInfo(weatherCode: number): WeatherInfo {
  return weatherMap[weatherCode] || {
    emoji: '🌈',
    label: 'Unknown',
    description: 'Unknown weather condition',
    altEmojis: ['🌈']
  };
}

export function getRandomWeatherIcon(weatherCode: number): string {
  const info = getWeatherInfo(weatherCode);
  const allEmojis = [info.emoji, ...info.altEmojis];
  return allEmojis[Math.floor(Math.random() * allEmojis.length)];
}