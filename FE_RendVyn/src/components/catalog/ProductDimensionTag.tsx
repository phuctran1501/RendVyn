import { cn } from '@/lib/utils';
import { formatDimensionsCm } from '@/utils/format';

interface ProductDimensionTagProps {
  widthCm: number;
  depthCm: number;
  heightCm: number;
  className?: string;
}

/** Đường kích thước kiểu bản vẽ, điểm nhận diện của RENDVYN. */
export function ProductDimensionTag({
  widthCm,
  depthCm,
  heightCm,
  className,
}: ProductDimensionTagProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span
        aria-hidden
        className="flex h-2 items-center border-x border-accent"
      >
        <span className="h-px w-full bg-accent" />
      </span>
      <p className="text-label text-accent-strong">
        <span className="sr-only">Kích thước rộng × sâu × cao: </span>
        {formatDimensionsCm(widthCm, depthCm, heightCm)}
      </p>
    </div>
  );
}
