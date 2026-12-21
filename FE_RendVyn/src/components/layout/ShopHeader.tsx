'use client';

import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AccountMenu } from '@/components/layout/AccountMenu';
import { FloatingHeader } from '@/components/layout/FloatingHeader';
import { Logo } from '@/components/layout/Logo';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { SearchForm } from '@/components/layout/SearchForm';
import { getShopChrome } from '@/components/layout/shop-chrome';
import { CONTAINER_CLASS, ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

function FullHeader() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-30 border-b border-line bg-white',
        isScrolled && 'shadow-card',
      )}
    >
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-wrap items-center gap-x-4 gap-y-2 py-2 md:flex-nowrap md:gap-x-6',
        )}
      >
        <Logo />
        <Link
          href={ROUTES.PRODUCTS}
          className="hidden min-h-11 items-center rounded-control px-2 font-semibold whitespace-nowrap hover:text-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none md:inline-flex"
        >
          Danh mục
        </Link>
        {/* Điện thoại: ô tìm kiếm xuống hàng thứ hai. */}
        <div className="order-last w-full md:order-none md:max-w-xl md:flex-1">
          <SearchForm />
        </div>
        <div className="ml-auto flex items-center gap-1">
          <NotificationBell />
          <Link
            href={ROUTES.CART}
            aria-label="Giỏ hàng"
            className={ICON_BUTTON_CLASS}
          >
            <ShoppingCart aria-hidden strokeWidth={1.5} className="size-5" />
          </Link>
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}

export function ShopHeader() {
  const { header } = getShopChrome(usePathname());

  if (header === 'none') return null;
  if (header === 'full') return <FullHeader />;
  if (header === 'floating') return <FloatingHeader />;

  return (
    <header className="border-b border-line bg-white">
      <div className={cn(CONTAINER_CLASS, 'py-2')}>
        <Logo />
      </div>
    </header>
  );
}
