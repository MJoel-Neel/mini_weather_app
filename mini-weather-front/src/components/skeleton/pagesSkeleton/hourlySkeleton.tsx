import { Skeleton } from "@/components/ui/skeleton"

export function HourlySkeleton() {
    return (<div className="bg-card text-card-foreground rounded-lg shadow p-5 w-full">

        <div className="gap-2 flex justify-between
        w-9/10 mx-auto mb-10 place-items-center">
            <Skeleton className="h-10 w-4/10 mx-auto bg-border rounded-lg" />
            <Skeleton className="h-10 w-4/10 mx-auto bg-border rounded-lg" />
            <Skeleton className="h-10 w-1/10 mx-auto bg-border rounded-lg" />
        </div>
        <div className="w-9/10 mx-auto">
            <Skeleton className="h-5 w-5/10 bg-border mb-5 rounded-lg" />
        </div>
        <div className="grid grid-rows-3 gap-5">
            <Skeleton className="h-10 w-9/10 mx-auto bg-border rounded-lg" />
            <Skeleton className="h-10 w-9/10 mx-auto bg-border rounded-lg" />
            <Skeleton className="h-10 w-9/10 mx-auto bg-border rounded-lg" />
            <Skeleton className="h-10 w-9/10 mx-auto bg-border rounded-lg" />
            <Skeleton className="h-10 w-9/10 mx-auto bg-border rounded-lg" />
        </div>
    </div>)
} 