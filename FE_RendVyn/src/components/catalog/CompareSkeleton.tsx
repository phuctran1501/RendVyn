import { Skeleton } from '@/components/ui/skeleton';

export function CompareSkeleton() {
  return (
    <div role="status" className="grid grid-cols-3 gap-4 md:grid-cols-4">
      <span className="sr-only">Đang tải</span>
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton
          key={index}
          className="h-96 rounded-card last:hidden md:last:block"
        />
      ))}
    </div>
  );
}
