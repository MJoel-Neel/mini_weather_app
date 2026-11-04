import { Button } from "@/components/ui/button";
import { Bomb, RotateCcw } from "lucide-react";
import volcan from "@/assets/404/volcan.svg"
import { useCity, useOpen } from "@/store/selectors/useWeatherStore.selector";
import error400 from '@/assets/400/400.svg'

interface WeatherErrorProps {
    error: Error | null;
    refreshFn: () => void
}
export function WeatherError({ error, refreshFn }: WeatherErrorProps) {
    const open = useOpen()
    const city = useCity()


    return <div>
        {!city ? <div className="mt-10 sm:h-140 h-100 py-5 w-9/10 
        mx-auto max-w-md mb-10">
            <div className="h-8/10 mb-10">
                <img src={error400}
                    className="w-full h-full object-cover" alt="" />
            </div>
            <div className="h-1/10 w-9/10 mx-auto
            gap-2 grid justify-items-center">
            <p className="text-center text-muted-foreground">
                Try to define a city by 
                using ctrl + k or by clicking
                the button below
            </p>
            <Button className="cursor-pointer max-w-fit"
            onClick={open}>Define a city</Button>
            </div>
        </div>

            :

            <div className="w-full mx-auto items-center 
        px-5 bg-card my-10 lg:w-8/10
    h-100 grid grid-cols-1 rounded-lg overflow-hidden">
                <div className="md:col-start-2 md:-col-end-1">
                    <img src={volcan}
                        className="w-9/10 mx-auto  max-w-50 md:max-w-full h-full object-cover" alt="" />
                </div>

                <div className=" h-fit p-5 md:col-start-1 md:row-start-1  bg-border/50 rounded-lg">
                    <div className="grid grid-cols-1 gap-2 mb-5">
                        <span className="font-bold uppercase text-destructive">
                            An error occured
                        </span>
                        <p className="break-normal p-2 justify-items-start
                grid grid-cols-[1fr_9fr] bg-border/80 rounded-lg tracking-wide">
                            <Bomb size={18} className="text-destructive" />
                            <span>
                                {error?.message || 'Failed to load weather'}
                            </span>
                        </p>
                    </div>
                    <Button variant='destructive'
                        className="uppercase text-xs self-center mx-auto cursor-pointer "
                        onClick={() => refreshFn()}>
                        <RotateCcw size={15} />
                        Retry
                    </Button>
                </div>
            </div>
        }


    </div>
}