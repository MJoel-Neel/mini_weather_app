import type { FullWeatherResponse } from "@/types/weather.type";

export function fullWeatherResponse (data : any) : FullWeatherResponse | null {
    if(data && data.current && typeof data.longitude === 'number') {
        return data as FullWeatherResponse
    }
    else if(data?.data && data?.data?.current && typeof data?.data?.longitude === 'number') {
        return data?.data as FullWeatherResponse
    }
    else {
        return null
    }
}