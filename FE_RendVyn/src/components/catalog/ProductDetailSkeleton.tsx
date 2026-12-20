import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

export function ProductDetailSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-6 md:grid-cols-2 lg:gap-12">
        <Skeleton className="aspect-square rounded-card" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-9 w-2/5" />
          <Skeleton className="h-32" />
          <Skeleton className="h-11 w-3/5" />
        </div>
      </div>
      <LoadingSkeleton count={3} />
    </div>
  );
}
