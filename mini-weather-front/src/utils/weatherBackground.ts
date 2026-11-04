type Path = Record<number, string> ;
interface backgroundPaths {
    day : Path,
    night: Path
}
export const backgroundPaths : backgroundPaths = {
    day: {
        // Clear & Cloudy (0-3)
    0 : '/background/day/clear-sky-day.svg',
    1 : '/background/day/mostly-clear-day.svg',
    2 : '/background/day/partly-cloudy-day.svg',
    3 : '/background/day/overcast-day.svg',

    // Fog (45-48)
    45 : '/background/day/fog-day.svg', 
    48 : '/background/day/fog.avif', 
    
    // Drizzle (51-57)
    51 : '/background/day/rain-day.avif', 
    53 : '/background/day/rain-day.avif', 
    55 : '/background/day/rain-day.avif', 
    56 : '/background/day/snow.svg', 
    57 : '/background/day/snow.svg', 
    
    // Rain (61-67)
    61 : '/background/day/rain-day.avif', 
    63 : '/background/day/rain-day.avif', 
    65 : '/background/day/rain-day.avif', 
    66 : '/background/day/snow.svg', 
    67 : '/background/day/snow.svg', 
    
    // Snow (71-77)
    71 : '/background/day/snow.svg', 
    73 : '/background/day/snow.svg', 
    75 : '/background/day/snow.svg', 
    77 : '/background/day/snow.svg', 
    
    // Rain Showers (80-82)
    80 : '/background/day/rain-day.avif', 
    81 : '/background/day/rain-day.avif', 
    82 : '/background/day/rain-day.avif', 
    
    // Snow Showers (85-86)
    85 : '/background/day/snow.svg', 
    86 : '/background/day/snow.svg', 
    
    // Thunderstorm (95-99)
    95 : '/background/day/thunderstorm.avif', 
    96 : '/background/day/thunderstorm.avif', 
    97 : '/background/day/thunderstorm.avif', 
    98 : '/background/day/thunderstorm.avif', 
    99 : '/background/day/thunderstorm.avif', 
    },

    night: {
        // Clear & Cloudy (0-3)
    0 : '/background/night/clear-sky-night.svg',
    1 : '/background/night/partly-cloudy-night.svg',
    2 : '/background/night/partly-cloudy-night.svg',
    3 : '/background/night/partly-cloudy-night.svg',

    // Fog (45-48)
    45 : '/background/night/fog-night.svg', 
    48 : '/background/night/fog.avif', 
    
    // Drizzle (51-57)
    51 : '/background/night/rain-night.svg', 
    53 : '/background/night/rain-night.svg', 
    55 : '/background/night/rain-night.svg', 
    56 : '/background/night/snow.svg', 
    57 : '/background/night/snow.svg', 
    
    // Rain (61-67)
    61 : '/background/night/rain-night.svg', 
    63 : '/background/night/rain-night.svg', 
    65 : '/background/night/rain-night.svg', 
    66 : '/background/night/snow.svg', 
    67 : '/background/night/snow.svg', 
    
    // Snow (71-77)
    71 : '/background/night/snow.svg', 
    73 : '/background/night/snow.svg', 
    75 : '/background/night/snow.svg', 
    77 : '/background/night/snow.svg', 
    
    // Rain Showers (80-82)
    80 : '/background/night/rain-night.svg', 
    81 : '/background/night/rain-night.svg', 
    82 : '/background/night/rain-night.svg', 
    
    // Snow Showers (85-86)
    85 : '/background/night/snow.svg', 
    86 : '/background/night/snow.svg', 
    
    // Thunderstorm (95-99)
    95 : '/background/night/thunderstorm.avif', 
    96 : '/background/night/thunderstorm.avif', 
    97 : '/background/night/thunderstorm.avif', 
    98 : '/background/night/thunderstorm.avif', 
    99 : '/background/night/thunderstorm.avif', 
    }
};



export const getWeatherBackgroundPath = (code: number, isDay?: number): string => {
    if(isDay === 0) return backgroundPaths.night[code] || '/background/night/night.svg';; 
    return backgroundPaths.day[code] || '/background/day/sun.svg';
};