import { Skeleton } from "@/components/ui/skeleton"

export function DailyWeatherSkeleton () {
    return ( <div className="bg-card text-card-foreground rounded-lg
    grid gap-5 shadow py-5 w-full">
        <Skeleton className="h-20 w-8/10 rounded-lg mx-auto bg-border" />
        <Skeleton className="h-20 w-8/10 rounded-lg mx-auto bg-border" />
        <Skeleton className="h-20 w-8/10 rounded-lg mx-auto bg-border" />
        <Skeleton className="h-20 w-8/10 rounded-lg mx-auto bg-border" />
        <Skeleton className="h-20 w-8/10 rounded-lg mx-auto bg-border" />
    </div> )
}