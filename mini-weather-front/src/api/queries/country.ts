import type { FetchCountryData, FetchCountryError } from "@/types/country.type";


export type CountryData = FetchCountryData |  FetchCountryError;

export default async function fetchCountry(country: string): Promise<CountryData> {
    if(country.length < 2) return {success: false, error: "search's length has to be at least 2, bro! "};
    const baseUrl = import.meta.env.WEATHER_FETCHING_API_URL || 'http://localhost:3000';
    const url = new URL(String((baseUrl + '/country')));
    url.searchParams.append('q', country)
    const response = await fetch(String(url))
    if (!response.ok) {
        return await response.json() as FetchCountryError
    }
    const data: FetchCountryData = await response.json()

    if (!data) throw new Error(`No data received for this Param q=${country}`)
    return data
}

