import fetchCountry from "@/api/queries/country";
import { queryKeys } from "@/api/queries/queryKeys";
import { useQuery } from "@tanstack/react-query";

export default function useCountryQuery(city : string) {
    return useQuery({
        queryKey: queryKeys.weather.detail(city),
        queryFn: () => fetchCountry(city),
        enabled: !!city
    })
}