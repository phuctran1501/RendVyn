'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CountBadge } from '@/components/layout/CountBadge';
import { isNavItemActive, type NavItem } from '@/constants/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

/** Số đếm chờ xử lý theo đường dẫn, ví dụ { [ROUTES.ADMIN_PRODUCTS]: 5 }. */
export type NavBadges = Partial<Record<string, number>>;

interface SidebarNavProps {
  label: string;
  items: NavItem[];
  badges?: NavBadges;
  /** Chỉ hiện icon, tên mục nằm trong title và nhãn truy cập. */
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({
  label: navLabel,
  items,
  badges,
  isCollapsed = false,
  onNavigate,
}: SidebarNavProps) {
  const pathname = usePathname();
  const { hasRole } = useAuth();

  return (
    <nav aria-label={navLabel}>
      <ul className="flex flex-col gap-1">
        {items
          .filter(({ role }) => !role || hasRole(role))
          .map(({ href, label, icon: Icon }) => {
            const isActive = isNavItemActive(href, pathname);
            const count = badges?.[href] ?? 0;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  title={isCollapsed ? label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-11 items-center gap-3 rounded-control px-3 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none',
                    isActive
                      ? 'bg-primary-100 font-semibold text-primary'
                      : 'hover:bg-primary-50',
                    isCollapsed && 'justify-center',
                  )}
                >
                  <Icon
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-5 shrink-0"
                  />
                  <span className={isCollapsed ? 'sr-only' : 'flex-1'}>
                    {label}
                  </span>
                  {count > 0 && (
                    <span className="sr-only">, {count} mục chờ xử lý</span>
                  )}
                  <CountBadge
                    count={count}
                    className={cn(isCollapsed && 'absolute top-0 right-0')}
                  />
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
