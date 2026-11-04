import type { HourlyForecast } from "@/types/weather.type"
import { formatWeatherDateWithArray, getNext24Hours, getTime, getRandomWeatherIcon } from "@/utils/formatForecast";
import { ChevronRight, Droplet } from "lucide-react";
import { useNavigate } from "react-router";


interface HourlyWeather {
    hourlyWeatherData: HourlyForecast;
    hourlyWeatherUnits: Record<string, string>
}
export default function HourlytWeather({ hourlyWeatherData, hourlyWeatherUnits }: HourlyWeather) {

    const finalHourlyWeatherData = formatWeatherDateWithArray<HourlyForecast>(hourlyWeatherData)
    const next24Hours = getNext24Hours(finalHourlyWeatherData)
    
   

    const navigate = useNavigate();
    const handleRedirection = () => {
        navigate('/weather/hourly');
    };

    return (<div className="bg-card text-card-foreground
        mx-auto w-full overflow-hidden rounded-lg  shadow cursor-default"
    >

        <div className="scroll-fade-x scrollbar-none overflow-x-auto">
            <div className="py-4 px-10  items-center gap-1
        w-fit shadow-2xl flex overflow-x-auto ">
                {
                    next24Hours.map((hour: any, i) => {
                        return (<Hourly key={i} hourData={hour} units={hourlyWeatherUnits} />)
                    })
                }
            </div>
        </div>


        <div className="flex justify-end px-3">
            <div className="py-1 mb-2 bg-border/60 text-xs rounded w-fit
         font-semibold text-muted-foreground px-3
        flex items-center gap-1 cursor-pointer"
                onClick={handleRedirection}>
                <span>12 Hours to 7+ Days Forecast</span>
                <ChevronRight size={15} /> </div>
        </div>

    </div>)
}


interface HourlyProps {
    hourData: Record<keyof HourlyForecast, number> & { time: string };
    units: Record<keyof HourlyForecast, string>
}
function Hourly({ hourData, units }: HourlyProps) {
    return <div className="w-17 py-2 font-semibold
      p-2 rounded-2xl bg-border/50
    grid grid-cols-1 place-items-center gap-3">
        <div className="text-muted-foreground text-xs"> {getTime(hourData.time)} </div>
        <div> {getRandomWeatherIcon(hourData.weathercode)}  </div>
        <div> {hourData.temperature_2m} °</div>
        <div className="gap-0.5 flex items-center">
            <Droplet size={12} strokeWidth={1} />
            {hourData.precipitation_probability} {units.precipitation_probability} </div>
    </div>
}
