import type { CurrentWeatherFull } from "@/types/weather.type";
import { Droplets, Eye, MapPinOff, Thermometer } from 'lucide-react'

import { useNavigate } from "react-router";
import { getWeatherInfo } from "@/utils/formatForecast";
import { WeatherIconcard } from "../common/weatherIconCard";
import { useEffect, useState } from "react";
import { getWeatherBackgroundPath } from "@/utils/weatherBackground";

interface CurrentWeatherProps {
    currentWeatherData: CurrentWeatherFull;
    currentWeatherunits: Record<string, string>;
    currentWeathercity: string;
}

export default function CurrentWeather({ currentWeatherData, currentWeatherunits, currentWeathercity }: CurrentWeatherProps) {

    const [bgSrc, setBgSrc] = useState<string | undefined>(undefined)

    
    useEffect(() => {
        const isDay = currentWeatherData.is_day;
        const weatherCode = currentWeatherData.weather_code;
        const bg = getWeatherBackgroundPath(weatherCode, isDay)
        setBgSrc(bg ?? undefined)

    }, [currentWeatherData.is_day, currentWeatherData.weather_code])

    
    const navigate = useNavigate()
    const handkeRedirection = () => {
        navigate('/weather/today')
    }





    return (
        <div className={`p-4 overflow-hidden ${bgSrc ? 'text-white' : 'bg-card'}
        w-full mx-auto rounded-lg z-30 relative shadow cursor-pointer`}
            onClick={handkeRedirection} >
            {bgSrc && (<> <div className="inset-0 absolute z-0">
                <img src={bgSrc ?? undefined}
                    className="object-cover h-full w-full" alt=""
                    loading="lazy" />
            </div>

                <div className="absolute inset-0 z-10 bg-gray-900/70 dark:bg-black/50 backdrop-blur-[1px]" />
            </>)}

            <div className="relative z-20 mt-auto" >
                <div className="flex items-center gap-3 text-xs
            mb-3  ">
                    <MapPinOff />
                    <p>{currentWeathercity}</p>
                </div>

                <div className="grid grid-cols-[6fr_4fr] gap-3 place-items-center ">
                    <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-2
                place-items-start lg:my-10   mx-auto">
                        <div>
                            <div className="flex items-end gap-2 mb-5 text-chart-3">
                                <span className="text-6xl font-bold lg:text-8xl">
                                    {currentWeatherData?.temperature_2m}
                                </span>
                                <span className="text-2xl lg:text-4xl">
                                    {currentWeatherunits?.temperature_2m || '°C'}
                                </span>
                            </div>

                            <div>
                                <p className="text-xl font-medium lg:text-2xl lg:font-semibold">
                                    {getWeatherInfo(currentWeatherData.weather_code).label}
                                    <span className="ml-2">
                                        {getWeatherInfo(currentWeatherData.weather_code).emoji}
                                    </span>
                                </p>
                                <p className="text-muted-foreground">
                                    {getWeatherInfo(currentWeatherData.weather_code).description}
                                </p>
                            </div>
                        </div>

                        <div className="mt-10 font-semibold text-xs lg:gap-2 lg:text-sm flex flex-col gap-1">
                            <p className="flex gap-1 items-center">
                                <Eye size={12} strokeWidth={1} />
                                <span>Visibility</span>
                                <span className="text-xs text-muted-foreground"> {currentWeatherData.visibility} </span>
                                <span className="text-xs text-muted-foreground"> {currentWeatherunits.visibility} </span>
                            </p>
                            <p className="flex gap-1 items-center">
                                <Thermometer size={12} strokeWidth={1} />
                                <span>Feels like </span>

                                <span className="text-xs text-muted-foreground"> {currentWeatherData.apparent_temperature} </span>
                                <span className="text-xs text-muted-foreground"> {currentWeatherunits.apparent_temperature} </span>
                            </p>
                            <p className="flex gap-1 items-center">
                                <Droplets size={12} strokeWidth={1} />
                                <span >Relative Humidity</span>
                                <span className="text-xs text-muted-foreground"> {currentWeatherData.relative_humidity_2m} </span>
                                <span className="text-xs text-muted-foreground"> {currentWeatherunits.relative_humidity_2m} </span>
                            </p>
                        </div>

                    </div>
                    <div className="">
                        <WeatherIconcard code={currentWeatherData.weather_code}
                            isDay={currentWeatherData.is_day}
                            className="md:w-40 md:h-40 h-20 w-20 " />
                    </div>
                </div>
            </div>
        </div>
    );
}