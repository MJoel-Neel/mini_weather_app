import Footer from "./footer"
import Header from "./header"
import { Outlet } from 'react-router'
import WeatherSearching from "../search/weatherSearching"
import { useCity,  useSetIsDay, useSetWeatherCode } from "@/store/selectors/useWeatherStore.selector"
import useWeatherQuery from "@/hooks/useWeatherQuery"
import { useEffect } from "react"
import { isFetchWeatherData } from "@/utils/typeGuard"
import { fullWeatherResponse } from "@/utils/formatFullWeatherResponse"

export default function MainLayout() {
    const city = useCity()
    const { data, isFetching } = useWeatherQuery(city)

    const setIsDay = useSetIsDay()
    const setWeatherCode = useSetWeatherCode()

    useEffect(() => {
        handleData()
    }, [isFetching, data])

    const handleData = () => {
        if (isFetchWeatherData(data)) {
            const finalData = fullWeatherResponse(data.data);
            const currentIsDayValue: number = finalData?.current.is_day ?? 0;
            setIsDay(currentIsDayValue)
            const currentWeatherCodeValue: number = finalData?.current.weather_code ?? 4;
            setWeatherCode(currentWeatherCodeValue)
        }
    }


    return <div className="text-sm relative min-h-screen
    flex flex-col">
        <div>
            <WeatherSearching />
        </div>

        <header className="fixed top-5 w-full z-50">
            <Header />
        </header>

        <main className="mt-20 mb-30 mx-auto w-11/12 min-h-full
        sm:w-9/10 xl:w-300 lg:w-250 relative">
            <Outlet />
        </main>

        <footer className="w-full absolute bottom-0">
            <Footer />
        </footer>
    </div>
}