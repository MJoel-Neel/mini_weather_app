import { Skeleton } from "@/components/ui/skeleton"

export function TodayCurrentCardSkeleton () {
    return (<div className="bg-card text-card-foreground rounded-lg shadow p-5 w-full">

        <div className="flex gap-2 justify-start">
            <Skeleton className="h-5 w-1/10 bg-border rounded-lg" />
            <Skeleton className="h-5 w-6/10 bg-border rounded-lg" />
        </div>
        <div className="my-5">
            <Skeleton className="h-20 w-40 bg-border rounded-lg" />
        </div>

        <div className="bg-border/40 p-2 flex justify-around
        rounded-full py-4 mb-10 items-center md:px-5">
            <div className="mb-2 w-6/10">
                <div className="flex gap-2 mb-2">
                    <Skeleton className="h-10 w-5/10 bg-border rounded-lg" />
                    <Skeleton className="h-10 w-10 bg-border rounded-lg" />
                </div>
                <div>
                    <Skeleton className="h-5 w-7/10 bg-border rounded-lg" />
                </div>
            </div>

            <div>
                <Skeleton className="h-20 w-20 md:h-30 md:w-30 bg-border rounded-lg" />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-5 md:
        justify-items-center md:grid-cols-4" >
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
            <Skeleton className="h-15 w-30 bg-border rounded-lg" />
        </div>

    </div>)
}