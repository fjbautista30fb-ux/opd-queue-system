import { Skeleton } from "../ui/skeleton";

export default function SkeletonTable() {
  return (
    <div className="space-y-1">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
