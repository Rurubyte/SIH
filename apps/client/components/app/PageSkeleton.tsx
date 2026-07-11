"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4 py-4">
      <Skeleton className="h-10 w-2/5 max-w-xs rounded-md bg-neutral-100" />
      <Skeleton className="h-4 w-4/5 max-w-md rounded-md bg-neutral-100" />
      <div className="grid gap-3 md:grid-cols-2">
        <Skeleton className="h-32 rounded-md bg-neutral-100" />
        <Skeleton className="h-32 rounded-md bg-neutral-100" />
      </div>
    </div>
  );
}
