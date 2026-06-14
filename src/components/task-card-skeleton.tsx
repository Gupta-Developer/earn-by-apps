
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function TaskCardSkeleton() {
  return (
    <Card className="shadow-md rounded-lg overflow-hidden h-full">
      <CardContent className="p-4 flex items-center justify-between h-full">
        <div className="flex items-center gap-4 w-full">
          <Skeleton className="h-[50px] w-[50px] rounded-lg" />
          <div className="space-y-2 w-full">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
