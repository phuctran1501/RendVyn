import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type SkeletonVariant = 'list' | 'card' | 'table';

const LAYOUT: Record<SkeletonVariant, { wrapper: string; item: string }> = {
  list: { wrapper: 'flex flex-col gap-4', item: 'h-20 rounded-card' },
  card: {
    wrapper: 'grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4',
    item: 'aspect-3/4 rounded-card',
  },
  table: { wrapper: 'flex flex-col gap-2', item: 'h-12' },
};

interface LoadingSkeletonProps {
  /** Chọn hình khối giống nội dung thật: danh sách, lưới thẻ hoặc bảng. */
  variant?: SkeletonVariant;
  count?: number;
  className?: string;
}

export function LoadingSkeleton({
  variant = 'list',
  count = 4,
  className,
}: LoadingSkeletonProps) {
  const { wrapper, item } = LAYOUT[variant];

  return (
    <div role="status" className={cn(wrapper, className)}>
      <span className="sr-only">Đang tải</span>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={item} />
      ))}
    </div>
  );
}
