import { HourlyWeatherSkeleton } from "@/components/skeleton/weatherSkeleton/hourlyWeatherSkeleton";
import { DailyWeatherSkeleton } from "@/components/skeleton/weatherSkeleton/dailyWeatherSkeleton";
import { UvIndexSkeleton } from "@/components/skeleton/weatherSkeleton/uvIndexSkeleton";
import { TodayCurrentCardSkeleton } from "../weatherSkeleton/todayCurrentCardSkeleton";


export function HomeSkeleton() {
    return <div>
        <div className="my-10"> <TodayCurrentCardSkeleton /> </div>
        <div className="my-5"> <HourlyWeatherSkeleton /> </div>
        <div className="grid grid-cols-1 md:grid-cols-2 my-5 ">
            <div> <UvIndexSkeleton /> </div>
            <div> <DailyWeatherSkeleton />  </div>
        </div>
    </div>
}