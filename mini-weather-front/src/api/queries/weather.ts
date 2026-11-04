import type { FetchWeatherData, FetchWeatherError } from "@/types/weather.type";



export type WeatherData  = FetchWeatherError | FetchWeatherData;


export default async function findWeather(country: string) : Promise<WeatherData>{
    const baseUrl = import.meta.env.WEATHER_FETCHING_API_URL || 'http://localhost:3000';
    const url = new URL(String((baseUrl + '/weather')));
    url.searchParams.append('q', country)

    const response = await fetch(String(url))
    if (!response.ok) {
        return await response.json() as FetchWeatherError
    };

    const data : FetchWeatherData= await response.json()
    if (!data) throw new Error(`No Weather received for this Param q=${country}`)
    return data

}
 