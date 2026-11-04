import { useCity } from "@/store/selectors/useWeatherStore.selector";
import CurrentWeather from "@/components/weather/currentWeather";
import useWeatherQuery from "@/hooks/useWeatherQuery";
import { isFetchWeatherData } from "@/utils/typeGuard";
import { fullWeatherResponse } from "@/utils/formatFullWeatherResponse";
import DailyWeather from "@/components/weather/dailyWeather";
import { RefreshCcw } from "lucide-react";
import { CustomSelect } from "@/components/common/customSelect";
import { useMemo, useState } from "react";
import { formatDate, formatWeatherDateWithArray, getTime } from "@/utils/formatForecast";
import type { HourlyForecast } from "@/types/weather.type";
import { SingleHour } from "@/components/common/singleHour";
import { CalendarClock, ClipboardClock, Hourglass, RotateCwFadingClock, Calendar, CalendarCheck, CableCar, CalendarFold } from "lucide-react"
import { HourlySkeleton } from "@/components/skeleton/pagesSkeleton/hourlySkeleton";
import { WeatherError } from "@/components/errors/weatherError";

const randomHourIcon = () => {
    const icon = [CalendarClock, ClipboardClock, Hourglass, RotateCwFadingClock,]
    return icon[Math.floor(Math.random() * icon.length)]
}
const randomDayIcon = () => {
    const icon = [CalendarClock, Calendar, CalendarCheck, CableCar, CalendarFold]
    return icon[Math.floor(Math.random() * icon.length)]
}

export default function Hourly() {
    const city = useCity()
    const { refetch, isError, error, data,
        isFetching } = useWeatherQuery(city)
    const [day, setDay] = useState<string>(() => {
        return new Date().toISOString().split('T')[0]
    })
    const [hour, setHour] = useState<string>('')

    const refreshFilter = () => {
        setHour('');
        setDay('');
    }



    const finalData = useMemo(() => {
        if (isFetchWeatherData(data)) return fullWeatherResponse(data.data);
        return fullWeatherResponse(data);
    }, [data])


    const finalHourlyWeatherData = useMemo(() => {
        if (!finalData?.hourly) return;
        return formatWeatherDateWithArray<HourlyForecast>(finalData?.hourly)
    }, [finalData])

    const Days = useMemo(() => {
        return finalHourlyWeatherData ? Object.keys(finalHourlyWeatherData).map(date => {
            const label = formatDate(date).label
            return { value: date, label }
        }) : []
    }, [finalHourlyWeatherData])

    const Hours = useMemo(() => {
        return [...Array.from({ length: 10 }, (_, i) => `0${i}:00`),
        ...(Array.from({ length: 14 }, (_, i) => `${10 + i}:00`))
        ].map(hour => {
            return { value: hour, label: getTime(hour) }
        })
    }, []);

    const filteredHourlyData = useMemo(() => {
        try {
            if(!finalHourlyWeatherData) return null;
            if (!day || day === '') return finalHourlyWeatherData;
            const filteredDay = Object.keys(finalHourlyWeatherData).find(
                D => day.trim() === D.trim()
            );
            
            if (!filteredDay) return finalHourlyWeatherData;
            const rawDayData = finalHourlyWeatherData[filteredDay];
            const dayData = { [day] : rawDayData }
            if (!hour) return dayData;

            const rawHourData = rawDayData.find((H: any) => H.time === `${day}T${hour}`.trim());;
            const hourData = { [day] : [rawHourData] }
            
            if (!hourData) return dayData ?? finalHourlyWeatherData ;
            return hourData;
            
        } catch (error) {
            console.error('Error filtering hourly data:', error);
            return null;
        }

    }, [day, hour, finalHourlyWeatherData]);


    if (isError) {
        return <WeatherError error={error} refreshFn={refetch} />;
    }

    if (isFetching) {
        return <div className="p-4">
            <HourlySkeleton />
        </div>;
    }

    return <div>
        <div className="my-10">
            {/* finalData?.current_units && finalData?.current &&
                <CurrentWeather currentWeatherunits={finalData?.current_units} currentWeatherData={finalData?.current} currentWeathercity={city} />
           */ }
        </div>

        <div>
            <div className="gap-2 flex justify-center w-full
            items-center lg:w-7/10 mx-auto">
                <div className="grid grid-cols-2 gap-2 w-9/10">
                    <CustomSelect Icon={randomDayIcon()} items={Days} value={day} onValueChange={(value) => setDay(value)} label="Choose a day" placeholder="Day" />
                    <CustomSelect items={Hours} value={hour} Icon={randomHourIcon()}
                        onValueChange={(value) => setHour(value)} label="Choose a Hour" placeholder="Hour" />
                </div>
                <div className="rounded flex items-center px-2 bg-border/50 hover:bg-border
                 w-fit cursor-pointer"
                    onClick={refreshFilter}>
                    <RefreshCcw strokeWidth={1.2} width={18} />
                </div>
            </div>

            <div className="grid gap-2 mt-5 mb-15 lg:w-7/10 w-full mx-auto">
                {filteredHourlyData ? Object.keys(filteredHourlyData).map((key, i) => {
                    const date = new Date(key).toDateString()
                    return <div key={i} className="grid grid-cols-1 gap-5">
                        <em className="text-muted-foreground mt-5 "> {date} </em>
                        <div className="grid grid-cols-1 gap-3">
                            {filteredHourlyData[key].map((D: any, i) => {
                                return <SingleHour key={i} items={D} units={finalData?.hourly_units} />
                            })

                            }
                        </div>
                    </div>
                })
                : ''}

            </div>
        </div>


        <div className="my-5 w-full">

            {/* finalData?.daily && finalData?.daily_units &&
                <DailyWeather dailyWeatherData={finalData.daily} dailyWeatherUnits={finalData.daily_units} />
            */}

        </div>


    </div>
}