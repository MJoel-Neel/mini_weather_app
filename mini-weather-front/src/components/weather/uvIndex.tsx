import { getRandomWeatherIcon } from '@/utils/formatForecast';
import { Badge } from "@/components/ui/badge"
import { Tag } from 'lucide-react';
import { useMemo} from 'react';


export interface UVInfo {
    range: [number, number];
    color: string;
    label: string;
    emoji: string;
}

const UV_COLORS: UVInfo[] = [
    { range: [0, 2], color: '#4CAF50', label: 'Low', emoji: '🟢' },
    { range: [3, 5], color: '#FFEB3B', label: 'Moderate', emoji: '🟡' },
    { range: [6, 7], color: '#FF9800', label: 'High', emoji: '🟠' },
    { range: [8, 10], color: '#F44336', label: 'Very High', emoji: '🔴' },
    { range: [11, 99], color: '#9C27B0', label: 'Extreme', emoji: '🟣' },
];

function getUVInfo(uvIndex: number) {
    const info = UV_COLORS.find(({ range }) => uvIndex >= range[0] && uvIndex <= range[1]);
    return info || UV_COLORS[0];
}

export function UVIndexCard({ uvIndex, date, weathercode, maxUvIndex }: { uvIndex: number; date?: string; weathercode?: number; maxUvIndex?: number; }) {
    const uvInfo = getUVInfo(Math.ceil(uvIndex));
    const percentage = Math.min(100, (uvIndex / 11) * 100);

    // Recommendations based on UV index
    const recommendations = useMemo(() => {
        if (uvIndex <= 2) return ['☀️ Safe to be outside', '🧴 No sunscreen needed'];
        if (uvIndex <= 5) return ['🧴 Wear sunscreen SPF 30+', '👒 Wear a hat', '🕶️ Wear sunglasses'];
        if (uvIndex <= 7) return ['🧴 Wear sunscreen SPF 50+', '👒 Wear a hat', '🕶️ Wear sunglasses', '⛱️ Seek shade at midday'];
        if (uvIndex <= 10) return ['🧴 Wear sunscreen SPF 50+', '⛱️ Stay in shade', '👒 Wear a hat', '🕶️ Wear sunglasses', '☂️ Use umbrella'];
        return ['🚫 Avoid being outside', '🧴 Wear sunscreen SPF 50+', '⛱️ Stay in shade', '👒 Wear a hat', '🕶️ Wear sunglasses'];
    }, [uvIndex]);

    return (
        <div className="bg-card rounded-xl shadow-lg p-6">
            <div className='flex justify-between items-center'>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="text-2xl">
                        {getRandomWeatherIcon(weathercode || 4)}
                    </span> UV Index
                </h3>

                <div className="text-center mb-4">
                    <p className="text-sm text-muted-foreground">
                        {date ? new Date(date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric'
                        }) : 'Currently'}
                    </p>
                </div>
            </div>

            {/* UV Index Display */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <span
                        className="text-4xl font-bold"
                        style={{ color: uvInfo.color }}
                    >
                        {uvIndex}
                    </span>
                    <div>
                        <Badge
                            variant='secondary'
                        >
                            {uvInfo.emoji} {uvInfo.label}
                        </Badge>
                    </div>
                </div>

                <div className="text-right">
                    <p className="text-sm text-muted-foreground">Max UV Index</p>
                    <p className="text-sm font-semibold">UV {maxUvIndex ?? uvIndex}</p>
                </div>
            </div>

            {/* UV Bar */}
            <div className="relative h-1 w-full mt-7 mb-5">
                {/* Gradient background */}
                <div className='relative h-3 overflow-hidden rounded-full'>
                    <div className="absolute inset-0 flex">
                        <div className="w-[18%] bg-[#4CAF50]"></div>
                        <div className="w-[27%] bg-[#FFEB3B]"></div>
                        <div className="w-[18%] bg-[#FF9800]"></div>
                        <div className="w-[27%] bg-[#F44336]"></div>
                        <div className="w-[10%] bg-[#9C27B0]"></div>
                    </div>
                </div>

                {/* Indicator */}
                <div
                    className="absolute top-0 shadow-lg h-fit flex items-start"
                    style={{ left: `${percentage}%` }}
                >
                    <div className='absolute top-0 -translate-y-10/9
                   flex items-center justify-end transform'>
                        <Tag size={25} strokeWidth={1} 
                        className='transform -translate-x-1/2 rotate-z-[-135deg]' />
                    </div>

                </div>
            </div>

            {/* Scale labels */}
            <div className="flex justify-between text-xs text-muted-foreground px-1 mb-4">
                <span>0</span>
                <span>2 Low</span>
                <span>5 Mod</span>
                <span>7 High</span>
                <span>10 VH</span>
                <span>11+</span>
            </div>

            {/* Recommendations */}
            <div className="bg-border/50 rounded-lg p-3">
                <p className="lg:text-lg font-semibold mb-5">🛡️ Recommendations:</p>
                <ul className="text-muted-foreground space-y-2">
                    {recommendations.map((rec, i) => (
                        <li key={i} className="flex items-center gap-2">
                            <span className="text-xs lg:text-sm">{rec}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
} 
