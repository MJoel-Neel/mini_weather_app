import { useCity } from "@/store/selectors/useWeatherStore.selector";
import CurrentWeather from "@/components/weather/currentWeather";
import useWeatherQuery from "@/hooks/useWeatherQuery";
import { isFetchWeatherData } from "@/utils/typeGuard";
import { fullWeatherResponse } from "@/utils/formatFullWeatherResponse";
import DailyWeather from "@/components/weather/dailyWeather";
import HourlytWeather from "@/components/weather/hourlyWeather";
import { UVIndexCard } from "@/components/weather/uvIndex";
import { HomeSkeleton } from "@/components/skeleton/pagesSkeleton/homeSkeleton";
import { WeatherError } from "@/components/errors/weatherError";

export default function Home() {
    const city = useCity()

    const { refetch, isError, error, data,
        isFetching } = useWeatherQuery(city)

    if (isFetching) {
        return <div className="p-4">
            <HomeSkeleton />
        </div>;
    }


    if (isError || !isFetchWeatherData(data)) {
        return  <WeatherError error={error} refreshFn={refetch} />;
    }

    const finalData = fullWeatherResponse(data.data)

    return <div>
        <div className="my-10">
            {  finalData?.current_units && finalData?.current &&
                <CurrentWeather currentWeatherunits={finalData?.current_units} currentWeatherData={finalData?.current} currentWeathercity={city} />
            }
        </div>


        <div className="my-5">
            {finalData?.hourly && finalData?.hourly_units &&
                <HourlytWeather hourlyWeatherData={finalData.hourly} hourlyWeatherUnits={finalData.hourly_units} />
            }

        </div>

        <div className="my-5 w-full gap-5 grid grid-cols-1 md:grid-cols-2">
            <div className="w-full">
                {finalData?.daily && finalData?.daily_units &&
                <DailyWeather dailyWeatherData={finalData.daily} dailyWeatherUnits={finalData.daily_units} />
            }
            </div>
            <div className="max-h-fit">
              {finalData?.current && 
                <UVIndexCard uvIndex={finalData.current.uv_index}
                weathercode={finalData.current.weather_code} />
                }
            </div>
        </div>


    </div>
}