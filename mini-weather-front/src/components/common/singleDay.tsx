import { useCity } from "@/store/selectors/useWeatherStore.selector";
import type { DailyForecast } from "@/types/weather.type";
import { dailyWeatherFields } from "@/utils/formatedRawdata";
import { getWeatherInfo } from "@/utils/formatForecast";
import { ChevronDown, ChevronUp, HatGlasses, MapPinOff } from "lucide-react";
import { useEffect, useState } from "react";
import { SunriseSunsetCard } from "../weather/sun";
import { UVIndexCard } from "../weather/uvIndex";

interface SingleDayProps {
    dayItems: (Record<keyof DailyForecast, string | number> & { time: string })[];
    units?: Record<keyof DailyForecast, string>
}

export function SingleDay({ dayItems, units }: SingleDayProps) {
    const city = useCity().split(',')[0]
    const [isOpen, setisOpen] = useState<boolean>(false)

    useEffect(() => {
        const todayDate = new Date().toISOString().split('T')[0]
        if (dayItems[0].time === todayDate) {
            setisOpen(true)
        }
    }, [])

    return dayItems.map((weather, i) => {
        const time = new Date(weather.time).toDateString()
        const tempMoy = ((Number(weather.temperature_2m_max)
            + Number(weather.temperature_2m_min)) / 2).toFixed(1)
        const description = getWeatherInfo(Number(weather.weathercode)).description;
        const icon = getWeatherInfo(Number(weather.weathercode)).emoji;
        const label = getWeatherInfo(Number(weather.weathercode)).label;

        return <div key={i} className={`bg-card pt-2 shadow rounded-lg text-card-foreground
        max-h-fit w-full lg:max-w-200  ${isOpen ? 'border lg:max-w-full' : ''}`}>
            <div onClick={() => setisOpen(!isOpen)} 
                className="cursor-pointer">
                <div className="grid grid-cols-[5fr_4fr_1fr]
            place-items-center mb-2">

                    <div className="self-start h-fit">
                        <p className="text-xs italic mb-1"> {time} </p>
                        <div className="flex items-center gap-2
                    text-muted-foreground">
                            <MapPinOff size={15} strokeWidth={1} />
                            <span> {city} </span>
                        </div>
                    </div>

                    <div>
                        <p className={`flex items-end gap-0.5
                     text-chart-3 text-4xl lg:text-7xl font-bold`}>
                            <span>{tempMoy}</span>
                            <span className="text-muted-foreground text-2xl"> {units?.temperature_2m_max} </span>
                        </p>
                    </div>

                    <div>
                        {isOpen ? <ChevronUp size={30} strokeWidth={1} /> :
                            <ChevronDown size={30} strokeWidth={1} />}
                    </div>
                </div>

                <div className="text-card-foreground w-9/10 mx-auto mb-5">
                    <p className="">
                        <span className="font-semibold text-lg">
                            {label} {icon}
                        </span>
                    </p>
                    <p className="text-muted-foreground italic">
                        {description}
                    </p>
                </div>
            </div>

            {isOpen && <div>
                <div className="bg-border/50 pb-5 pt-2 px-1
                grid-cols-2 grid gap-2">
                    {Object.keys(weather).map((D, i) => {
                        if (D.includes('time') || D.includes('sunset') ||
                            D.includes('sunrise') || D.includes('weathercode')) return;
                        const label = dailyWeatherFields[D as keyof DailyForecast]?.label ?? 'UNKNOW';
                        const Icon = dailyWeatherFields[D as keyof DailyForecast]?.icon ?? HatGlasses;
                        let value = weather[D as keyof DailyForecast]
                        const weatherUnit = units ? units[D as keyof DailyForecast] : '';

                        return <div key={i}
                            className="bg-card rounded-md p-2">
                            <div className="flex items-center gap-1 mb-2">
                                <Icon size={18} strokeWidth={1} />
                                <span> {label} </span>
                            </div>
                            <div>
                                <span className="font-semibold text-lg tracking-wider">
                                    {value}
                                    {weatherUnit}
                                </span>
                            </div>
                        </div>
                    })}

                </div>
                <div className="grid gap-3  grid-cols-1 md:grid-cols-2 ">
                    <UVIndexCard uvIndex={Number(weather.uv_index_max)}
                    maxUvIndex={Number(weather.uv_index_max)}
                    date={String(weather.time)} weathercode={Number(weather.weathercode)} />

                    <SunriseSunsetCard sunrise={String(weather.sunrise)}
                    sunset={String(weather.sunset)} date={String(weather.time)}
                     />
                </div>
            </div>}
        </div>
    })
}