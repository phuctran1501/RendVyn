import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-11 w-full min-w-0 rounded-control border border-line bg-white px-4 text-body text-ink transition-colors duration-150 placeholder:text-muted hover:border-line-strong',
        'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none',
        'aria-invalid:border-danger',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
