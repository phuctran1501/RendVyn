import { Suspense, type ReactNode } from 'react';
import { AccountSidebar } from '@/components/layout/AccountSidebar';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { cn } from '@/lib/utils';

/** Khung 2 cột cho mọi trang /account/*. Điện thoại chỉ còn nội dung, lối tắt nằm trong trang /account. */
export function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className={cn(CONTAINER_CLASS, 'flex flex-1 gap-8 py-6 md:py-8')}>
      <aside className="hidden w-62 shrink-0 md:block">
        <Suspense>
          <AccountSidebar />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
