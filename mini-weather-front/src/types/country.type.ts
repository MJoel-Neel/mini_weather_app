export interface FetchCountryError {
    success: boolean;
    error: string;
}
export interface Country {
    place_id: number;
    lat: string;
    lon: string;
    display_name: string;
    class: string;
    type: string;
    importance: number;
    address?: {
        country?: string;
        city?: string;
        state?: string;
    };
}
export interface FetchCountryData {
    data: Country[],
    query: string;
    count: number;
    success: boolean;
}