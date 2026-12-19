'use client';

import { ArrowLeft, ChevronRight, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AccountMenu } from '@/components/layout/AccountMenu';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { isNavItemActive, type NavItem } from '@/constants/navigation';
import { USER_ROLE } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

interface DashboardTopbarProps {
  title: string;
  rootHref: string;
  items: NavItem[];
  onOpenMenu: () => void;
}

export function DashboardTopbar({
  title,
  rootHref,
  items,
  onOpenMenu,
}: DashboardTopbarProps) {
  const pathname = usePathname();
  const { hasRole } = useAuth();
  const current = items.find(
    ({ href }) => href !== rootHref && isNavItemActive(href, pathname),
  );

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-white px-4 py-2 md:px-6">
      <button
        type="button"
        aria-label="Mở menu"
        onClick={onOpenMenu}
        className={cn(ICON_BUTTON_CLASS, 'md:hidden')}
      >
        <Menu aria-hidden strokeWidth={1.5} className="size-5" />
      </button>

      <nav aria-label="Vị trí trang" className="min-w-0 flex-1">
        {current ? (
          <ol className="flex items-center gap-1">
            <li className="hidden shrink-0 items-center gap-1 sm:flex">
              <Link
                href={rootHref}
                className="inline-flex min-h-11 items-center rounded-control text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
              >
                {title}
              </Link>
              <ChevronRight
                aria-hidden
                strokeWidth={1.5}
                className="size-4 text-muted"
              />
            </li>
            <li aria-current="page" className="truncate font-semibold">
              {current.label}
            </li>
          </ol>
        ) : (
          <p aria-current="page" className="truncate font-semibold">
            {title}
          </p>
        )}
      </nav>

      {hasRole(USER_ROLE.CUSTOMER) && (
        <Link
          href={ROUTES.HOME}
          aria-label="Về trang mua sắm"
          className={cn(ICON_BUTTON_CLASS, 'gap-2 lg:w-auto lg:px-4')}
        >
          <ArrowLeft aria-hidden strokeWidth={1.5} className="size-5" />
          <span className="hidden font-semibold lg:inline">
            Về trang mua sắm
          </span>
        </Link>
      )}
      <NotificationBell />
      <AccountMenu />
    </header>
  );
}
