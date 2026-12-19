'use client';

import { SidebarNav } from '@/components/layout/SidebarNav';
import { ACCOUNT_NAV } from '@/constants/navigation';

export function AccountSidebar() {
  return <SidebarNav label="Menu tài khoản" items={ACCOUNT_NAV} />;
}
