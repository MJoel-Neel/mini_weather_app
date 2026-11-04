import { useMemo, useState, useEffect } from 'react';
import { Sun, Moon, Clock } from 'lucide-react';



export function SunriseSunsetCard({ sunrise, sunset, date }: { sunrise: string; sunset: string; date: string }) {
    const [currentTime, setCurrentTime] = useState(new Date());
    
    // Update time every minute
    useEffect(() => {
        const interval = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(interval);
    }, []);

    const { sunriseTime, sunsetTime, dayLength, sunrisePercent, sunsetPercent, currentPercent, isDaytime } = useMemo(() => {
        const sunriseDate = new Date(sunrise);
        const sunsetDate = new Date(sunset);
        const now = currentTime;
        
        // Get hours in 24-hour format (0-24)
        const getHours = (date: Date) => date.getHours() + date.getMinutes() / 60;
        
        const sunriseHours = getHours(sunriseDate);
        const sunsetHours = getHours(sunsetDate);
        const currentHours = getHours(now);
        
        // Calculate percentages for 24-hour (0-24)
        const toPercent = (hours: number) => (hours / 24) * 100;
        
        const sunriseP = toPercent(sunriseHours);
        const sunsetP = toPercent(sunsetHours);
        const currentP = toPercent(currentHours);
        
        // Day length
        const dayLengthHours = sunsetHours - sunriseHours;
        
        // Check if currently daytime
        const isDay = currentHours >= sunriseHours && currentHours <= sunsetHours;
        
        return {
            sunriseTime: sunriseDate.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            }),
            sunsetTime: sunsetDate.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            }),
            dayLength: `${Math.floor(dayLengthHours)}h ${Math.round((dayLengthHours % 1) * 60)}m`,
            sunrisePercent: sunriseP,
            sunsetPercent: sunsetP,
            currentPercent: currentP,
            isDaytime: isDay
        };
    }, [sunrise, sunset, currentTime]);

    // Calculate sun position on the arc
    const getSunPosition = (percent: number) => {
        const x = percent;
        const y = 90 - Math.sin((percent / 100) * Math.PI) * 80;
        return { x, y };
    };

    const sunrisePos = getSunPosition(sunrisePercent);
    const sunsetPos = getSunPosition(sunsetPercent);
    const currentPos = getSunPosition(currentPercent);

    return (
        <div className="bg-card rounded-lg shadow-lg p-6">
            <div className='flex flex-wrap gap-1 items-center justify-between'>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="text-xl">🌅</span> Sunrise & Sunset
            </h3>
            <div className="text-center mb-4">
                <p className="text-sm text-muted-foreground">
                    {new Date(date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'long', 
                        day: 'numeric' 
                    })}
                </p>
            </div>
        </div>

            {/* Time Labels - 24-hour format */}
            <div className="flex justify-between text-xs text-muted-foreground mb-1 px-2">
                <span>12 AM</span>
                <span>04 AM</span>
                <span>08 AM</span>
                <span>12 PM</span>
                <span>04 PM</span>
                <span>08 PM</span>
                <span>12AM</span>
            </div>

            {/* Curve Visualization */}
            <div className="relative h-40 bg-linear-to-b from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-lg overflow-hidden">
                <div className="absolute inset-0">
                    {[0, 25, 50, 75, 100].map((pos) => (
                        <div 
                            key={pos}
                            className="absolute top-0 bottom-0 w-px bg-white/20"
                            style={{ left: `${pos}%` }}
                        />
                    ))}
                    <div className="absolute inset-x-0 top-1/2 h-px bg-white/20" />
                </div>

                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {/* Background arc (semi-transparent) */}
                    <path
                        d="M 0,90 Q 50,10 100,90"
                        fill="none"
                        stroke="rgba(255,255,255,0.2)"
                        strokeWidth="2"
                        strokeDasharray="4,4"
                    />
                    
                    {/* Day path (colored) - from sunrise to sunset */}
                    <path
                        d={`M ${sunrisePos.x},${sunrisePos.y} Q 50,10 ${sunsetPos.x},${sunsetPos.y}`}
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />

                    {/* Night path (dark blue) - from sunset to sunrise */}
                    <path
                        d={`M ${sunsetPos.x},${sunsetPos.y} Q 50,10 ${sunrisePos.x + 100},${sunrisePos.y}`}
                        fill="none"
                        stroke="#4B5563"
                        strokeWidth="2"
                        strokeDasharray="4,4"
                        opacity="0.5"
                    />

                    {/* Glow effect behind the sun */}
                    <circle 
                        cx={currentPos.x} 
                        cy={currentPos.y} 
                        r="12" 
                        fill={isDaytime ? '#FCD34D' : '#93C5FD'}
                        opacity="0.2"
                    />
                    <circle 
                        cx={currentPos.x} 
                        cy={currentPos.y} 
                        r="8" 
                        fill={isDaytime ? '#FCD34D' : '#93C5FD'}
                        opacity="0.4"
                    />
                </svg>

                {/* Current time indicator - Sun or Moon icon */}
                <div 
                    className="absolute transition-all duration-1000"
                    style={{ 
                        left: `${currentPos.x}%`,
                        top: `${currentPos.y}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    <div className="relative">
                        {isDaytime ? (
                            <Sun className="w-8 h-8 text-yellow-500 drop-shadow-lg animate-pulse" />
                        ) : (
                            <Moon className="w-8 h-8 text-blue-300 drop-shadow-lg animate-pulse" />
                        )}
                        {/* Glow */}
                        <div className={`absolute inset-0 -z-10 blur-xl ${
                            isDaytime ? 'bg-yellow-400/30' : 'bg-blue-300/30'
                        } rounded-full`} />
                    </div>
                </div>

                {/* Sunrise marker */}
                <div 
                    className="absolute"
                    style={{ 
                        left: `${sunrisePos.x}%`,
                        top: `${sunrisePos.y}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    <div className="relative">
                        <Sun className="w-5 h-5 text-orange-400" />
                        <div className="text-center mt-1 text-[10px] text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap">
                            {sunriseTime}
                        </div>
                    </div>
                </div>

                {/* Sunset marker */}
                <div 
                    className="absolute"
                    style={{ 
                        left: `${sunsetPos.x}%`,
                        top: `${sunsetPos.y}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                >
                    <div className="relative">
                        <Moon className="w-5 h-5 text-blue-400" />
                        <div className="text-center mt-1 text-[10px] text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap">
                            {sunsetTime}
                        </div>
                    </div>
                </div>

                {/* Ambient gradient overlay for time of day */}
                <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${
                    isDaytime ? 'opacity-0' : 'opacity-30'
                }`}>
                    <div className="absolute inset-0 bg-linear-to-t from-blue-900/50 via-transparent to-transparent" />
                </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="bg-chart-1/20 rounded-lg p-3 
                text-center justify-between flex flex-col">
                    <div className="flex items-center justify-center gap-1 text-orange-500 dark:text-orange-400">
                        <Sun className="w-4 h-4" />
                        <span className="text-xs font-medium">Sunrise</span>
                    </div>
                    <p className="text-sm font-semibold dark:text-white">{sunriseTime}</p>
                </div>
                <div className="bg-chart-3/20 rounded-lg p-3 text-center 
                justify-between flex flex-col">
                    <div className="flex items-center justify-center gap-1 text-blue-500 dark:text-blue-400">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs font-medium">Day Length</span>
                    </div>
                    <p className="text-sm font-semibold dark:text-white">{dayLength}</p>
                </div>
                <div className="bg-chart-5/20 rounded-lg p-3 text-center 
                justify-between flex flex-col">
                    <div className="flex items-center justify-center gap-1 text-purple-500 dark:text-purple-400">
                        <Moon className="w-4 h-4" />
                        <span className="text-xs font-medium">Sunset</span>
                    </div>
                    <p className="text-sm font-semibold dark:text-white">{sunsetTime}</p>
                </div>
            </div>

            {/* Status */}
            <div className="mt-4 text-center">
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                    isDaytime 
                        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' 
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                }`}>
                    {isDaytime ? '☀️ Daytime' : '🌚 Nighttime'}
                </span>
            </div>
        </div>
    );
}