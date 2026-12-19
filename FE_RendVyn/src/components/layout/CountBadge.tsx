import { cn } from '@/lib/utils';

/** Số đếm nhỏ trên chuông và menu. Chỉ để nhìn, nhãn truy cập đặt ở phần tử cha. */
export function CountBadge({
  count,
  max = 99,
  className,
}: {
  count: number;
  /** Vượt mức này thì hiện dạng 99+. */
  max?: number;
  className?: string;
}) {
  if (count <= 0) return null;

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-strong px-1 text-label text-white',
        className,
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  );
}
