import { Suspense, type ReactNode } from 'react';
import { BottomNav } from '@/components/layout/BottomNav';
import { ShopFooter } from '@/components/layout/ShopFooter';
import { ShopHeader } from '@/components/layout/ShopHeader';

/**
 * Khung khu mua hàng cho (public), (authenticated) và (customer).
 * Header, footer, thanh dưới đọc pathname nên cần Suspense ở các trang có tham số động;
 * nội dung trang nằm ngoài Suspense để vẫn được dựng sẵn.
 */
export function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense>
        <ShopHeader />
      </Suspense>
      <main className="flex flex-1 flex-col">{children}</main>
      <Suspense>
        <ShopFooter />
        <BottomNav />
      </Suspense>
    </>
  );
}
