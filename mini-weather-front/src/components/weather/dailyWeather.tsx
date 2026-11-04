import type { DailyForecast } from "@/types/weather.type"
import { formatDate, getRandomWeatherIcon } from "@/utils/formatForecast";
import { ChevronRight, Droplet } from 'lucide-react';

import { useNavigate } from "react-router";
import { formatWeatherDateWithArray } from "@/utils/formatForecast";

interface DailyWeather {
    dailyWeatherData: DailyForecast;
    dailyWeatherUnits: Record<keyof DailyForecast, string>
}
export default function DailyWeather({ dailyWeatherData, dailyWeatherUnits }: DailyWeather) {

    const navigate = useNavigate();
    const handleRedirection = () => {
        navigate('/weather/daily');
    };

    const finalDailyWeatherData = formatWeatherDateWithArray<DailyForecast>(dailyWeatherData);


    return (<div className="p-4 bg-card text-card-foreground
        w-full mx-auto rounded-lg shadow cursor-default">
        {Object.keys(finalDailyWeatherData).map((key, i) => {
            return <div key={i} className="grid grid-cols-1">
                <div className={`grid  font-semibold gap-2 my-2 
                ${formatDate(key).label === 'Yesterday' ? 'grid-cols-4 place-items-end' : 'grid-cols-[4fr_2fr_2fr_4fr]'} 
                hover:bg-border/70 w-full mx-auto rounded p-2 bg-border/50`}>
                    <p className={formatDate(key).label === 'Yesterday' ? 'text-muted-foreground' : ''} > {formatDate(key).label
                    } </p>
                    <p className={formatDate(key).label === 'Yesterday' ? 'hidden' : 'flex gap-2 items-center'}>
                        <Droplet size={12} strokeWidth={1} />
                        {<span className="gap-1 flex">
                            {finalDailyWeatherData[key][0].precipitation_probability_max}
                            {dailyWeatherUnits.precipitation_probability_max}
                        </span>
                        }
                    </p>

                    <p className="">
                        {formatDate(key).label !== 'Yesterday' && getRandomWeatherIcon(finalDailyWeatherData[key][0].weathercode)}

                    </p>

                    <p className={formatDate(key).label === 'Yesterday' ? 'text-muted-foreground flex gap-2' : 'flex gap-2'}>
                        <span className="flex gap-1">
                            {finalDailyWeatherData[key][0].temperature_2m_min}
                            <em className="text-muted-foreground">{dailyWeatherUnits.temperature_2m_min}</em>

                        </span>
                        <span className="flex gap-1">
                            {finalDailyWeatherData[key][0].temperature_2m_max}
                            <em className="text-muted-foreground"> {dailyWeatherUnits.temperature_2m_max} </em>
                        </span>

                    </p>
                </div>
            </div>
        })
        }

        <div className="flex justify-end mt-2">
            <div className="py-1 mb-2 bg-border/60 text-xs rounded w-fit
         font-semibold text-muted-foreground px-3
        flex items-center gap-1 cursor-pointer"
                onClick={handleRedirection}>
                <span>Daily forecast Details </span>
                <ChevronRight size={15} /> </div>
        </div>

    </div>)
}