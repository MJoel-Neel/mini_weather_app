import { useCity } from "@/store/selectors/useWeatherStore.selector";
import CurrentWeather from "@/components/weather/currentWeather";
import useWeatherQuery from "@/hooks/useWeatherQuery";
import { isFetchWeatherData } from "@/utils/typeGuard";
import { fullWeatherResponse } from "@/utils/formatFullWeatherResponse";
import DailyWeather from "@/components/weather/dailyWeather";
import HourlytWeather from "@/components/weather/hourlyWeather";
import { formatWeatherDateWithArray } from "@/utils/formatForecast";
import type { DailyForecast } from "@/types/weather.type";
import { SingleDay } from "@/components/common/singleDay";
import { DailySkeleton } from "@/components/skeleton/pagesSkeleton/dailySkeleton";
import { WeatherError } from "@/components/errors/weatherError";


export default function Daily() {
    const city = useCity()


    const { refetch, isError, error, data,
        isFetching } = useWeatherQuery(city)

    if (isFetching) {
        return <div className="p-4">
            <DailySkeleton />
        </div>;
    }


    if (isError || !isFetchWeatherData(data)) {
        return <WeatherError error={error} refreshFn={refetch} />  ;
    }

    const finalData = fullWeatherResponse(data.data)
    if (!finalData?.daily) return;
    const finalDailyWeatherData = formatWeatherDateWithArray<DailyForecast>(finalData?.daily);



    return <div className="">
        <div className="my-10">
            {/*finalData?.current_units && finalData?.current &&
                    <CurrentWeather currentWeatherunits={finalData?.current_units} currentWeatherData={finalData?.current} currentWeathercity={city} />
                */}
        </div>

        <div className="grid grid-cols-1 place-items-center
            gap-10 mx-auto">
            {Object.keys(finalDailyWeatherData).map((key, i) => {
                const dayData: any[] = finalDailyWeatherData[key]
                return <SingleDay key={i} dayItems={dayData} units={finalData?.daily_units} />
            })}
        </div>

        <div className="my-5">
            {/*finalData?.hourly && finalData?.hourly_units &&
                    <HourlytWeather hourlyWeatherData={finalData.hourly} hourlyWeatherUnits={finalData.hourly_units} />
                */}
        </div>

        <div className="my-5">
            <div>

            </div>
        </div>


    </div>
}