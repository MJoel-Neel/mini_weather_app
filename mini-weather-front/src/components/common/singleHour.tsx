import type { HourlyForecast } from "@/types/weather.type"
import { hourlyWeatherFields } from "@/utils/formatedRawdata"
import { getTime, getWeatherIcon, getWeatherInfo } from "@/utils/formatForecast"
import { ChevronDown, ChevronUp, Cloud, Droplets } from "lucide-react"
import { useEffect, useState } from "react"

interface SingleHour {
    items: Record<keyof HourlyForecast, number | string> & { time: string }
    units?: Record<keyof HourlyForecast, string>;
}


export function SingleHour({ items, units }: SingleHour) {
    const [isOpen, setIsOpen] = useState<boolean>(false)
    useEffect(() => {
        const weatherDate = new Date(items.time).toLocaleDateString('en-CA')
        const weatherTime = new Date(items.time).toLocaleTimeString('en-CA', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit'
        })
        const localDate = new Date().toLocaleDateString('en-CA');
        const localTime = new Date().toLocaleTimeString('en-US', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit'
        }).replace(/:\d\d/, ':00');

        if ((weatherDate === localDate)
            &&
            (weatherTime === localTime)
        ) setIsOpen(true)

    }, [items.time])

    return <div className={`rounded-lg bg-card ${isOpen ? 'border' : ''}`}>
        <div className="p-2 flex justify-between items-center w-full cursor-pointer
        hover:bg-border/60"
            onClick={() => setIsOpen(!isOpen)}>
            <div className="flex justify-between mx-auto w-9/10">
                <span className="text-muted-foreground text-[15px]
                 font-light "> {getTime(items.time)} </span>
                <span> {getWeatherIcon(items.weathercode as number)} </span>
                <span className="font-bold"> {items.temperature_2m} ° </span>
                <span className="flex gap-0.5 items-center">
                    <Droplets size={12} strokeWidth={1} />
                    {items.precipitation_probability}
                    %
                </span>
            </div>
            <div className="flex items-center">
                {isOpen ? <ChevronDown size={18} strokeWidth={1} /> : <ChevronUp size={18} strokeWidth={1} />}
            </div>
        </div>

        {
            isOpen && <hr className="border mb-3 w-9/10 mx-auto" />
        }

        {isOpen && <div className="w-9/10 mx-auto pb-3">
            <p className="font-semibold text-lg flex gap-1">
                <span>{getWeatherInfo(items.weathercode as number).label}</span>
                <span>{getWeatherInfo(items.weathercode as number).emoji}</span> </p>
            <p className="italic text-muted-foreground"> {getWeatherInfo(items.weathercode as number).description} </p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-5">
                    {Object.keys(items).map((key: any, i) => {
                        if (key.includes('time') ||
                            key.includes('temperature_2m') ||
                            key.includes('is_day') ||
                            key.includes('time') ||
                            key.includes('weathercode') ||
                            (key === 'precipitation' && items.precipitation === 0) ||
                            (key === 'rain' && items.rain === 0) ||
                            (key === 'showers' && items.showers === 0) ||
                            (key === 'snowfall' && items.snowfall === 0) ||
                            (key === 'snow_depth' && items.snow_depth === 0)
                        ) return;
                        const Icon = hourlyWeatherFields[key as keyof HourlyForecast]?.icon ?? Cloud
                        const label = hourlyWeatherFields[key as keyof HourlyForecast]?.label ?? key
                        const value = items[key as keyof HourlyForecast];


                        return <div key={i} className="bg-border/70 rounded-b-md py-1 pl-2">
                            <div className="flex gap-2 mb-2 items-center
                         text-muted-foreground text-xs">
                                <Icon size={15} strokeWidth={1} />
                                <span> {label} </span>

                            </div>
                            <div className="font-bold text-lg">
                                {value} {units ? units[key as keyof HourlyForecast] : ''}
                            </div>
                        </div>
                    })}
                </div>

        </div>}

    </div>
}