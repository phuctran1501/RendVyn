'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AccountMenu } from '@/components/layout/AccountMenu';
import { FloatingNav } from '@/components/layout/FloatingNav';
import { FloatingSearch } from '@/components/layout/FloatingSearch';
import { LogoRuler } from '@/components/layout/LogoRuler';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { ROUTES } from '@/constants/routes';
import { openRoomFitDialog } from '@/hooks/useRoomFitDialog';
import { cn } from '@/lib/utils';

export function FloatingHeader() {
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
        'fixed top-2.5 left-1/2 z-40 flex h-[52px] w-[calc(100%-24px)] max-w-[1200px] -translate-x-1/2 items-center justify-between gap-2 rounded-full border border-line/60 px-3 shadow-card backdrop-blur-md transition-colors duration-150 motion-reduce:transition-none md:top-3.5 md:h-[60px] md:w-[calc(100%-32px)] md:px-6',
        isScrolled ? 'bg-white/95' : 'bg-white/80',
      )}
    >
      <LogoRuler />
      <FloatingNav />
      <div className="flex shrink-0 items-center gap-1">
        <FloatingSearch />
        <NotificationBell />
        <Link
          href={ROUTES.CART}
          aria-label="Giỏ hàng"
          className={ICON_BUTTON_CLASS}
        >
          <ShoppingBag aria-hidden strokeWidth={1.5} className="size-5" />
        </Link>
        <AccountMenu />
        <button
          type="button"
          onClick={openRoomFitDialog}
          className="ml-1 hidden min-h-11 cursor-pointer items-center rounded-full bg-ink px-5 font-semibold whitespace-nowrap text-white hover:bg-ink-strong focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none md:inline-flex"
        >
          Thử trong phòng
        </button>
      </div>
    </header>
  );
}
