import { Skeleton } from "@/components/ui/skeleton"

export function HourlyWeatherSkeleton () {
    return ( <div className="bg-card text-card-foreground overflow-hidden
     rounded-lg shadow p-5 w-full">
        <div className="grid grid-rows-1 gap-2 place-items-center
        grid-cols-5 mb-5">
            <Skeleton className="bg-border h-30 w-full rounded-2xl" />
            <Skeleton className="bg-border h-30 w-full rounded-2xl" />
            <Skeleton className="bg-border h-30 w-full rounded-2xl" />
            <Skeleton className="bg-border h-30 w-full rounded-2xl" />
            <Skeleton className="bg-border h-30 w-full rounded-2xl" />  
        </div>
        <div className="flex justify-end">
            <Skeleton className="bg-border h-5 w-60 rounded-lg" />
        </div>
    </div> )
}