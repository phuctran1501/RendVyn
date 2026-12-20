import type { ReactNode } from 'react';
import { ABOVE_BOTTOM_NAV_CLASS } from '@/components/layout/styles';
import { cn } from '@/lib/utils';

/**
 * Thanh hành động trên điện thoại, dính ngay trên BottomNav.
 * Đặt cuối nội dung trang: cuộn tới footer thì thanh nằm lại nên không che gì.
 */
export function ProductActionBar({ children }: { children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Mua sản phẩm"
      className={cn(
        ABOVE_BOTTOM_NAV_CLASS,
        '-mx-4 flex gap-2 border-t border-line bg-white px-4 py-2 md:hidden',
        '[&>button]:min-w-0 [&>button]:flex-1 [&>button]:px-2 [&>button]:text-label max-[374px]:[&_svg]:hidden',
      )}
    >
      {children}
    </div>
  );
}
