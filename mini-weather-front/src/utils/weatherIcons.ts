type Path = Record<number, string> ;
interface iconPaths {
    day : Path,
    night: Path
}
export const iconPaths : iconPaths = {
    day: {
        // Clear & Cloudy (0-3)
    0 : '/icons/day/clear-day.svg',
    1 : '/icons/day/mostly-clear-day.svg',
    2 : '/icons/day/partly-cloudy-day.svg',
    3 : '/icons/day/overcast-day.svg',

    // Fog (45-48)
    45 : '/icons/day/extreme-day-fog.svg', 
    48 : '/icons/day/rime-fog.svg', 
    
    // Drizzle (51-57)
    51 : '/icons/day/mostly-clear-day-drizzle.svg', 
    53 : '/icons/day/overcast-day-drizzle.svg', 
    55 : '/icons/day/extreme-day-drizzle.svg', 
    56 : '/icons/day/sleet.svg', 
    57 : '/icons/day/sleet.svg', 
    
    // Rain (61-67)
    61 : '/icons/day/partly-cloudy-day-rain.svg', 
    63 : '/icons/day/overcast-day-rain.svg', 
    65 : '/icons/day/extreme-day-rain.svg', 
    66 : '/icons/day/sleet.svg', 
    67 : '/icons/day/sleet.svg', 
    
    // Snow (71-77)
    71 : '/icons/day/partly-cloudy-day-snow.svg', 
    73 : '/icons/day/overcast-day-snow.svg', 
    75 : '/icons/day/extreme-day-snow.svg', 
    77 : '/icons/day/snow-grains.svg', 
    
    // Rain Showers (80-82)
    80 : '/icons/day/mostly-clear-day-rain.svg', 
    81 : '/icons/day/mostly-clear-day-rain.svg', 
    82 : '/icons/day/mostly-clear-day-rain.svg', 
    
    // Snow Showers (85-86)
    85 : '/icons/day/mostly-clear-day-snow.svg', 
    86 : '/icons/day/mostly-clear-day-snow.svg', 
    
    // Thunderstorm (95-99)
    95 : '/icons/day/thunderstorms-day.svg', 
    96 : '/icons/day/thunderstorms-day-hail.svg', 
    97 : '/icons/day/thunderstorms-day-hail.svg', 
    98 : '/icons/day/thunderstorms-extreme-day-hail.svg', 
    99 : '/icons/day/thunderstorms-extreme-day-hail.svg', 
    },

    night: {
        // Clear & Cloudy (0-3)
    0 : '/icons/night/clear-night.svg',
    1 : '/icons/night/mostly-clear-night.svg',
    2 : '/icons/night/partly-cloudy-night.svg',
    3 : '/icons/night/overcast-night.svg',

    // Fog (45-48)
    45 : '/icons/night/extreme-night-fog.svg', 
    48 : '/icons/night/rime-fog.svg', 
    
    // Drizzle (51-57)
    51 : '/icons/night/mostly-clear-night-drizzle.svg', 
    53 : '/icons/night/overcast-night-drizzle.svg', 
    55 : '/icons/night/extreme-night-drizzle.svg', 
    56 : '/icons/night/sleet.svg', 
    57 : '/icons/night/sleet.svg', 
    
    // Rain (61-67)
    61 : '/icons/night/partly-cloudy-night-rain.svg', 
    63 : '/icons/night/overcast-night-rain.svg', 
    65 : '/icons/night/extreme-night-rain.svg', 
    66 : '/icons/night/sleet.svg', 
    67 : '/icons/night/sleet.svg', 
    
    // Snow (71-77)
    71 : '/icons/night/partly-cloudy-night-snow.svg', 
    73 : '/icons/night/overcast-night-snow.svg', 
    75 : '/icons/night/extreme-night-snow.svg', 
    77 : '/icons/night/snow-grains.svg', 
    
    // Rain Showers (80-82)
    80 : '/icons/night/mostly-clear-night-rain.svg', 
    81 : '/icons/night/mostly-clear-night-rain.svg', 
    82 : '/icons/night/mostly-clear-night-rain.svg', 
    
    // Snow Showers (85-86)
    85 : '/icons/night/mostly-clear-night-snow.svg', 
    86 : '/icons/night/mostly-clear-night-snow.svg', 
    
    // Thunderstorm (95-99)
    95 : '/icons/night/thunderstorms-night.svg', 
    96 : '/icons/night/thunderstorms-night-hail.svg', 
    97 : '/icons/night/thunderstorms-night-hail.svg', 
    98 : '/icons/night/thunderstorms-extreme-night-hail.svg', 
    99 : '/icons/night/thunderstorms-extreme-night-hail.svg', 
    }
};



export const getWeatherIconPath = (code: number, isDay?: number): string => {
    if(isDay === 0) return iconPaths.night[code] || '/icons/night/clear-night.svg';; 
    return iconPaths.day[code] || '/icons/day/clear-day.svg';
};