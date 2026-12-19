'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getShopChrome } from '@/components/layout/shop-chrome';
import { BOTTOM_NAV, isNavItemActive } from '@/constants/navigation';
import { USER_ROLE } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

/** Thanh điều hướng 5 mục, chỉ trên điện thoại. */
export function BottomNav() {
  const pathname = usePathname();
  const { isAuthenticated, hasRole } = useAuth();

  // Tài khoản ADMIN thuần ở trang tài khoản không mua hàng nên không cần thanh này.
  const isNonShopperAccount =
    pathname.startsWith(ROUTES.ACCOUNT) &&
    isAuthenticated &&
    !hasRole(USER_ROLE.CUSTOMER);
  if (!getShopChrome(pathname).hasBottomNav || isNonShopperAccount) return null;

  return (
    <nav
      aria-label="Điều hướng chính"
      className="sticky bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {BOTTOM_NAV.map(({ href, label, icon: Icon }) => {
          const isActive = isNavItemActive(href, pathname);
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex h-16 flex-col items-center justify-center text-[0.75rem] font-medium whitespace-nowrap focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none focus-visible:ring-inset',
                  isActive ? 'text-primary' : 'text-muted',
                )}
              >
                <span
                  className={cn(
                    'rounded-full px-3 py-1',
                    isActive && 'bg-primary-100',
                  )}
                >
                  <Icon aria-hidden strokeWidth={1.5} className="size-5" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
