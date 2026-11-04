import { Skeleton } from "@/components/ui/skeleton"

export function DailySkeleton () {
    return ( <div className="bg-card text-card-foreground rounded-lg
    grid grid-rows-3 gap-10 shadow p-5 w-full">
        <Skeleton className="h-25 w-9/10 mx-auto bg-border rounded-lg" />
        <Skeleton className="h-25 w-9/10 mx-auto bg-border rounded-lg" />
        <Skeleton className="h-25 w-9/10 mx-auto bg-border rounded-lg" />
    </div> )
} 