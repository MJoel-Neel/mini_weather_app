import type { CurrentWeatherFull, DailyForecast, HourlyForecast } from "@/types/weather.type";
import type { LucideIcon } from "lucide-react";
import {
    Thermometer,
    Droplets,
    Droplet,
    Snowflake,
    CloudSun,
    Cloud,
    Eye,
    Gauge,
    Clock,
    Sunrise,
    Sunset,
    Sun,
    CloudRain,
    Percent,
    Wind,
    Compass
} from 'lucide-react';


type DailyWeatherFields = {
    [K in keyof DailyForecast]: {
        label: string;
        icon: LucideIcon;
    };
};

export const dailyWeatherFields: DailyWeatherFields = {
    weathercode: { label: 'Weather Code', icon: CloudSun },
    temperature_2m_max: { label: 'Max Temperature', icon: Thermometer },
    temperature_2m_min: { label: 'Min Temperature', icon: Thermometer },
    apparent_temperature_max: { label: 'Max Apparent Temperature', icon: Thermometer },
    apparent_temperature_min: { label: 'Min Apparent Temperature', icon: Thermometer },
    sunrise: { label: 'Sunrise', icon: Sunrise },
    sunset: { label: 'Sunset', icon: Sunset },
    uv_index_max: { label: 'Max UV Index', icon: Sun },
    precipitation_sum: { label: 'Total Precipitation', icon: CloudRain },
    precipitation_probability_max: { label: 'Max Precipitation Probability', icon: Percent },
    wind_speed_10m_max: { label: 'Max Wind Speed', icon: Wind },
    wind_direction_10m_dominant: { label: 'Dominant Wind Direction', icon: Compass }
};

type HourlyWeatherFields = {
    [K in keyof HourlyForecast]: {
        label: string;
        icon: LucideIcon;
    };
};
export const hourlyWeatherFields: HourlyWeatherFields = {
    temperature_2m: { label: 'Temperature', icon: Thermometer },
    relative_humidity_2m: { label: 'Relative Humidity', icon: Droplets },
    dew_point_2m: { label: 'Dew Point', icon: Droplet },
    apparent_temperature: { label: 'Apparent Temperature', icon: Thermometer },
    precipitation_probability: { label: 'Precipitation Probability', icon: Percent },
    precipitation: { label: 'Precipitation', icon: CloudRain },
    rain: { label: 'Rain', icon: CloudRain },
    showers: { label: 'Showers', icon: CloudRain },
    snowfall: { label: 'Snowfall', icon: Snowflake },
    snow_depth: { label: 'Snow Depth', icon: Snowflake },
    weathercode: { label: 'Weather Code', icon: CloudSun },
    cloud_cover: { label: 'Cloud Cover', icon: Cloud },
    visibility: { label: 'Visibility', icon: Eye },
    wind_speed_10m: { label: 'Wind Speed', icon: Wind },
    wind_direction_10m: { label: 'Wind Direction', icon: Compass },
    wind_gusts_10m: { label: 'Wind Gusts', icon: Wind },
    uv_index: { label: 'UV Index', icon: Sun },
    is_day: { label: 'Is Day', icon: Sun },
    sunshine_duration: { label: 'Sunshine Duration', icon: Clock }
};



   export const currentWeatherFields: {key: keyof CurrentWeatherFull, label: string, icon: LucideIcon}[] = [
        {key : 'temperature_2m' , label: 'Temperature', icon: Thermometer },
        {key : 'relative_humidity_2m' ,label: 'Relative Humidity', icon: Droplets },
        {key : 'apparent_temperature' , label: 'Apparent Temperature', icon: Thermometer },
        {key : 'is_day' , label: 'Is Day', icon: Sun },
        {key : 'precipitation' , label: 'Precipitation', icon: CloudRain },
        {key : 'rain' , label: 'Rain', icon: CloudRain },
        {key : 'showers' , label: 'Showers', icon: CloudRain },
        {key : 'snowfall' , label: 'Snowfall', icon: Snowflake },
        {key : 'weather_code' , label: 'Weather Code', icon: CloudSun },
        {key : 'cloud_cover' , label: 'Cloud Cover', icon: Cloud },
        {key : 'pressure_msl' , label: 'Pressure MSL', icon: Gauge },
        {key : 'surface_pressure' , label: 'Surface Pressure', icon: Gauge },
        {key : 'wind_speed_10m' ,label: 'Wind Speed', icon: Wind },
        {key : 'wind_direction_10m' ,label: 'Wind Direction', icon: Compass },
        {key : 'wind_gusts_10m' ,label: 'Wind Gusts', icon: Wind },
        {key : 'uv_index' , label: 'UV Index', icon: Sun },
        {key : 'visibility' , label: 'Visibility', icon: Eye },
        {key : 'dew_point_2m' ,label: 'Dew Point', icon: Droplet }
   ];
    