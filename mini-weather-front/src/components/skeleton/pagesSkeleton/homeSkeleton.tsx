import { CurrentWeatherSkeleton } from "@/components/skeleton/weatherSkeleton/currentWeatherSkeleton";
import { HourlyWeatherSkeleton } from "@/components/skeleton/weatherSkeleton/hourlyWeatherSkeleton";
import { DailyWeatherSkeleton } from "@/components/skeleton/weatherSkeleton/dailyWeatherSkeleton";
import { UvIndexSkeleton } from "@/components/skeleton/weatherSkeleton/uvIndexSkeleton";


export function HomeSkeleton() {
    return <div>
        <div className="my-10"> <CurrentWeatherSkeleton /> </div>
        <div className="my-5"> <HourlyWeatherSkeleton /> </div>
        <div className="grid grid-cols-1 gap-3
         md:grid-cols-2 my-5 ">
            <div> <DailyWeatherSkeleton />  </div>
            <div> <UvIndexSkeleton /> </div>
        </div>
    </div>
}