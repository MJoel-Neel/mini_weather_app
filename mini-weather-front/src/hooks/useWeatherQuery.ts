import { queryKeys } from "@/api/queries/queryKeys";
import findWeather from "@/api/queries/weather";
import { useQuery } from "@tanstack/react-query";

export default function useWeatherQuery(city: string) {
    return useQuery({
        queryKey: queryKeys.weather.detail(city),
        queryFn: () => findWeather(city),
        enabled: !!city,
    })
}