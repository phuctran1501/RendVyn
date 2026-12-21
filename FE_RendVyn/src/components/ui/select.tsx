import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Ô chọn gốc của trình duyệt, dùng tốt trên điện thoại và bàn phím. */
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-11 w-full min-w-0 cursor-pointer rounded-control border border-line bg-white px-3 text-body text-ink transition-colors duration-150 hover:border-line-strong',
        'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none',
        'disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
