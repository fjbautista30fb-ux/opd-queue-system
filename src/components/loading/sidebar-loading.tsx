import { Skeleton } from "@/components/ui/skeleton"; // Import the Skeleton component
import React from "react";

export function SidebarSkeleton() {
  return (
    <div className="p-4">
      {/* Mimic NavMain section */}
      <div className="mb-6 space-y-2">
        <Skeleton className="h-4 w-3/4 bg-gray-300" />
        <Skeleton className="h-4 w-5/6 bg-gray-300" />
        <Skeleton className="h-4 w-2/3 bg-gray-300" />
      </div>

      {/* Mimic NavManagement section */}
      <div className="mb-6 space-y-2">
        <Skeleton className="h-4 w-full bg-gray-300" />
        <Skeleton className="h-4 w-4/5 bg-gray-300" />
      </div>

      {/* Mimic NavSecondary section (at the bottom) */}
      {/* Use pt-6 to push it down, simulating mt-auto if the container supports flex column */}
      <div className="mt-auto space-y-2 pt-6">
        <Skeleton className="h-4 w-full bg-gray-300" />
        <Skeleton className="h-4 w-3/5 bg-gray-300" />
      </div>
    </div>
  );
}
