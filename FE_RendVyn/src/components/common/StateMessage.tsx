import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StateMessageProps {
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  role?: 'alert';
}

/** Khung chung của EmptyState và ErrorState. */
export function StateMessage({
  icon: Icon,
  iconClassName = 'text-muted',
  title,
  description,
  action,
  role,
}: StateMessageProps) {
  return (
    <div
      role={role}
      className="flex flex-col items-center gap-4 px-4 py-12 text-center"
    >
      <Icon
        aria-hidden
        strokeWidth={1.5}
        className={cn('size-6', iconClassName)}
      />
      <div className="flex max-w-md flex-col gap-1 break-words">
        <p className="text-title text-ink-strong">{title}</p>
        {description && <p className="text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
