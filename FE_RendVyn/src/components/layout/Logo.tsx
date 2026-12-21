import Link from 'next/link';
import type { ReactNode } from 'react';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

export function Logo({
  className,
  children = 'RENDVYN',
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Link
      href={ROUTES.HOME}
      aria-label="RENDVYN, về trang chủ"
      className={cn(
        'inline-flex min-h-11 items-center rounded-control text-title font-bold text-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none',
        className,
      )}
    >
      {children}
    </Link>
  );
}
