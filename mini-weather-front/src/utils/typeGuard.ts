import type { FetchCountryData } from "@/types/country.type";
import type { FetchWeatherData, FullWeatherResponse } from "@/types/weather.type";

export function isCountryData(data: any): data is FetchCountryData {
  return data && data.success === true && Array.isArray(data.data);
}


export function isFetchWeatherData(data: any): data is FetchWeatherData {
    return (
        data &&
        data.success === true &&
        data.data &&
        data.data.locationInfo && data.data.data &&
        typeof data.data.data.latitude === 'number' &&
        typeof data.data.data.longitude === 'number'
    );
}
