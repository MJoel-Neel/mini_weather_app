import { Skeleton } from "@/components/ui/skeleton"

export function SunSkeleton () {
    return ( <div className="bg-card text-card-foreground rounded-lg shadow p-5 w-full">
        <div className="flex gap-5 mb-5">
            <Skeleton className="bg-border h-7 w-1/2 rounded-lg" />
            <Skeleton className="bg-border h-3 w-1/2 rounded-lg" />
        </div>

        <div className="mb-5">
            <Skeleton className="bg-border h-40 w-9/10 mx-auto rounded-lg" />
        </div>

        <div className="my-5 grid grid-cols-3 w-9/10 mx-auto gap-5">
            <Skeleton className="bg-border h-15 rounded-lg" />
            <Skeleton className="bg-border h-15 rounded-lg" />
            <Skeleton className="bg-border h-15 rounded-lg" />
        </div>

        <div className="flex justify-center">
            <Skeleton className="bg-border h-7 w-30 rounded-lg" />
        </div>
    </div> )
}