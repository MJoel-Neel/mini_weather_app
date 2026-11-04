import { Skeleton } from "@/components/ui/skeleton"

export function UvIndexSkeleton() {
    return (<div className="bg-card text-card-foreground rounded-lg shadow p-5 w-full">
        <div className="flex justify-betwween gap-3 mb-3 items-start">
            <Skeleton className="h-7 w-10 bg-border rounded-lg" />
            <Skeleton className="h-7 w-20 bg-border rounded-lg" />
        </div>
        <div className="grid grid-cols-[6fr_4fr] mb-5 align-items-center">
            <div className="flex gap-2">
                <Skeleton className="h-7 w-20 bg-border rounded-lg" />
                <Skeleton className="h-7 w-10 bg-border rounded-lg" />
            </div>
            <div className="grid gap-2 justify-items-end">
                <Skeleton className="h-5 w-20 bg-border rounded-lg" />
                <Skeleton className="h-3 w-15 bg-border rounded-lg" />
            </div>
        </div>

        <div className="w-9/10 mx-auto">
            <Skeleton className="h-5 w-full bg-border rounded-full" />
        </div>

        <div className="grid mt-10 gap-3">
            <Skeleton className="h-5 w-6/10 bg-border rounded-lg" />
            <Skeleton className="h-3 w-4/10 bg-border rounded-lg" />
            <Skeleton className="h-3 w-4/10 bg-border rounded-lg" />
            <Skeleton className="h-3 w-4/10 bg-border rounded-lg" />
        </div>
    </div>)
}