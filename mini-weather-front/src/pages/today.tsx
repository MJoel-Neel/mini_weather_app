import { useCity } from "@/store/selectors/useWeatherStore.selector";
import useWeatherQuery from "@/hooks/useWeatherQuery";
import { isFetchWeatherData } from "@/utils/typeGuard";
import { fullWeatherResponse } from "@/utils/formatFullWeatherResponse";
import DailyWeather from "@/components/weather/dailyWeather";
import HourlytWeather from "@/components/weather/hourlyWeather";
import { UVIndexCard } from "@/components/weather/uvIndex";
import { TodayCurrentCard } from "@/components/weather/todayCurrentCard";
import { TodayCurrentCardSkeleton } from "@/components/skeleton/weatherSkeleton/todayCurrentCardSkeleton";
import { WeatherError } from "@/components/errors/weatherError";

export default function Today() {
    const city = useCity()

    const { refetch, isError, error, data,
        isFetching } = useWeatherQuery(city)

    if (isFetching) {
        return <div className="p-4">
            <TodayCurrentCardSkeleton />
        </div>;
    }


    if (isError || !isFetchWeatherData(data)) {
        return <WeatherError error={error} refreshFn={refetch} />;
    }

    const finalData = fullWeatherResponse(data.data)

    return <div>
        <div className="my-10">
            {finalData?.current_units && finalData?.current &&
                <TodayCurrentCard todayWeatherData={finalData.current} todayWeathercity={city} todayWeatherunits={finalData.current_units} />
            }
        </div>



        <div className="my-5">
            {finalData?.hourly && finalData?.hourly_units &&
                <HourlytWeather hourlyWeatherData={finalData.hourly} hourlyWeatherUnits={finalData.hourly_units} />
            }
        </div>

        <div className="my-5 w-full grid grid-cols-1 gap-2 md:grid-cols-2 ">
            <div className="w-full">
                {finalData?.current &&
                    <UVIndexCard uvIndex={finalData?.current.uv_index} />
                }
            </div>

            <div className="w-full">
                {finalData?.daily && finalData?.daily_units &&
                    <DailyWeather dailyWeatherData={finalData.daily} dailyWeatherUnits={finalData.daily_units} />
                }
            </div>
        </div>


    </div>
}
