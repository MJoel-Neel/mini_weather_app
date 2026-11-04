import { Skeleton } from "@/components/ui/skeleton"

export function CurrentWeatherSkeleton() {
    return (<div className="bg-card text-card-foreground rounded-lg shadow p-2 w-full">
        <div className="mb-5 flex gap-2">
            <Skeleton className="h-5 w-5 rounded-lg bg-border" />
            <Skeleton className="h-5 w-7/10 rounded-lg bg-border" />
        </div>

        <div className="flex justify-evenly items-center">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10
            w-6/10">
                <div className="">
                    <div className="mb-3">
                        <Skeleton className="h-10 w-6/10 rounded-lg bg-border" />
                    </div>
                    <div className="flex gap-2 mb-2">
                        <Skeleton className="h-5 w-4/10 rounded-lg bg-border" />
                        <Skeleton className="h-5 w-1/10rounded-lg bg-border" />
                    </div>
                    <div className="mb-3">
                        <Skeleton className="h-5 w-8/10 rounded-lg bg-border" />
                    </div>
                </div>

                <div className="grid gap-2">
                    <Skeleton className="h-5 w-5/10 rounded-lg bg-border" />
                    <Skeleton className="h-5 w-5/10 rounded-lg bg-border" />
                    <Skeleton className="h-5 w-5/10 rounded-lg bg-border" />
                </div>
            </div>

            <div className="w-3/10">
            <Skeleton className="md:h-40 md:w-40 h-25 w-25 rounded-lg bg-border" />
            </div>
        </div>
    </div>)
}