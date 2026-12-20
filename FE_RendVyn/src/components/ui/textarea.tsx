import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'min-h-28 w-full min-w-0 rounded-control border border-line bg-white px-4 py-2 text-body text-ink transition-colors duration-150 placeholder:text-muted hover:border-line-strong',
        'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none',
        'aria-invalid:border-danger',
        'disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
