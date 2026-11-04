import SearchInput from "./searchInput";
import ShowCountry from "./displayAvailableCountry";
import { useDialogState } from "@/store/selectors/useWeatherStore.selector";
import { useEffect } from "react";

export default function WeatherSearching() {

    const { close, isOpen, open } = useDialogState()
    const handleSearchDialogContainerClick = () => {
        close()
    }

        useEffect(() => {
            const handleKeydown = (e : KeyboardEvent) => {
                if(e.key === 'Escape') close();
                if(e.key === 'k' && e.ctrlKey) {
                e.preventDefault()
                open();
                };
            }
            window.addEventListener('keydown', handleKeydown)
           return () => ( window.removeEventListener('keydown', handleKeydown))
            
        })

    
    const handleDialogClick = (e : React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation()
    }

    return isOpen && <div onClick={handleSearchDialogContainerClick}
        className="h-screen w-screen z-40  fixed
         backdrop-blur-[1px]">
        <div
        onClick={handleDialogClick}
        className="z-50 bg-card text-card-foreground shadow-sm absolute
        top-4/10 left-1/2 -translate-x-1/2 -translate-y-5/10
        ring-2 ring-primary/10 pb-5
        w-9/10 m-auto h-fit xs:bg-amber-500 lg:w-md sm:w-md rounded-md p-3">
            <div>
                <SearchInput />
            </div>
            <div className="mt-2">
                <ShowCountry />
            </div>

        </div>
    </div>
}