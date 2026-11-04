import { MapPinOff } from "lucide-react";
import { WeatherIconcard } from "../common/weatherIconCard";
import { currentWeatherFields } from "@/utils/formatedRawdata";
import { getWeatherInfo } from "@/utils/formatForecast";
import type { CurrentWeatherFull } from "@/types/weather.type";


interface TodayCurrentCardProps {
    todayWeatherData: CurrentWeatherFull;
    todayWeatherunits: Record<keyof CurrentWeatherFull, string>;
    todayWeathercity: string;
}
export function TodayCurrentCard({ todayWeatherData, todayWeatherunits, todayWeathercity }: TodayCurrentCardProps) {
    const { description, emoji, label } = getWeatherInfo(todayWeatherData.weather_code)
 



    return (<div className="p-4 bg-card text-card-foreground
        w-full mx-auto rounded-lg shadow">

        <div className="flex items-center gap-3 
            mb-2 text-muted-foreground">
            <MapPinOff />
            <p className="text-xs" >{todayWeathercity}</p>
        </div>

        <div className="flex items-end gap-2 mb-5 
        font-bold text-chart-1">
            <span className="text-6xl md:text-8xl">
                {todayWeatherData?.temperature_2m}
            </span>
            <span className="text-3xl md:text-4xl 
            text-muted-foreground">
                {todayWeatherunits?.temperature_2m || '°C'}
            </span>
        </div>
        <div className="grid grid-cols-[6fr_4fr] rounded-full
        bg-border/30 place-items-center mb-10">
            <div><p className="text-xl lg:text-3xl font-semibold mb-1">
                <span> {label} </span>
                <span> {emoji} </span>
            </p>
                <p className="text-muted-foreground font-light italic lg:text-lg">
                    {description}
                </p></div>

            <div>
                 <WeatherIconcard code={todayWeatherData.weather_code} 
                 className="md:h-40 h-20 md:w-40 w-20" isDay={todayWeatherData.is_day} />
            </div>
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            {currentWeatherFields.map(({ key, label, icon: Icon }) => {
                if (key.includes('is_day') || key.includes('weather_code')) return;
                return (<div key={key} className="p-2 bg-border rounded-lg">
                    <p className="text-xs text-muted-foreground items-center flex gap-3">
                        <span>{label}</span>
                        <span><Icon size={18} /></span>
                    </p>
                    <p className="font-semibold">
                        {typeof todayWeatherData[key] === 'number'
                            ? (todayWeatherData[key] as number).toFixed(1)
                            : todayWeatherData[key]}
                        {todayWeatherunits[key] && (
                            <span className="text-xs text-muted-foreground ml-1">
                                {todayWeatherunits[key]}
                            </span>
                        )}
                    </p>
                </div>)
            })}
        </div>
    </div>)
}