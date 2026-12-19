'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { DashboardTopbar } from '@/components/layout/DashboardTopbar';
import { Logo } from '@/components/layout/Logo';
import { SidebarNav, type NavBadges } from '@/components/layout/SidebarNav';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ADMIN_NAV, SELLER_NAV } from '@/constants/navigation';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

const AREAS = {
  seller: {
    title: 'Kênh nhà bán hàng',
    rootHref: ROUTES.SELLER,
    items: SELLER_NAV,
  },
  admin: { title: 'Trang quản trị', rootHref: ROUTES.ADMIN, items: ADMIN_NAV },
} as const;

interface DashboardLayoutProps {
  area: keyof typeof AREAS;
  /** Số đếm chờ duyệt cạnh mục menu, T-30 truyền vào từ báo cáo tổng quan. */
  badges?: NavBadges;
  children: ReactNode;
}

export function DashboardLayout({
  area,
  badges,
  children,
}: DashboardLayoutProps) {
  const { title, rootHref, items } = AREAS[area];
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const ToggleIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <div className="flex flex-1">
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-white p-3 md:flex',
          isCollapsed ? 'w-18' : 'w-62',
        )}
      >
        <div
          className={cn(
            'flex items-center',
            isCollapsed ? 'justify-center' : 'justify-between pl-3',
          )}
        >
          {!isCollapsed && <Logo />}
          <button
            type="button"
            aria-label={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            aria-expanded={!isCollapsed}
            onClick={() => setIsCollapsed((current) => !current)}
            className={ICON_BUTTON_CLASS}
          >
            <ToggleIcon aria-hidden strokeWidth={1.5} className="size-5" />
          </button>
        </div>
        <SidebarNav
          label={title}
          items={items}
          badges={badges}
          isCollapsed={isCollapsed}
        />
      </aside>

      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription className="sr-only">
              Chọn mục để chuyển trang
            </SheetDescription>
          </SheetHeader>
          <SidebarNav
            label={title}
            items={items}
            badges={badges}
            onNavigate={() => setIsDrawerOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          title={title}
          rootHref={rootHref}
          items={items}
          onOpenMenu={() => setIsDrawerOpen(true)}
        />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
