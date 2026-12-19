import { cva } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import type { StatusTone } from '@/constants/statuses';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-label whitespace-nowrap',
  {
    variants: {
      tone: {
        success: 'border-transparent bg-success/10 text-success-strong',
        warning: 'border-transparent bg-warning/10 text-warning-strong',
        danger: 'border-transparent bg-danger/10 text-danger-strong',
        info: 'border-transparent bg-info/10 text-info-strong',
        neutral: 'border-line bg-surface text-muted',
      } satisfies Record<StatusTone, string>,
    },
  },
);

const DOT_CLASS: Record<StatusTone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  neutral: 'bg-muted',
};

interface BadgeProps extends ComponentProps<'span'> {
  tone?: StatusTone;
}

export function Badge({
  className,
  tone = 'neutral',
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      <span
        aria-hidden
        className={cn('size-2 shrink-0 rounded-full', DOT_CLASS[tone])}
      />
      {children}
    </span>
  );
}
