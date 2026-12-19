import { Suspense } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { RoleGuard } from '@/components/layout/RouteGuards';
import { USER_ROLE } from '@/constants/roles';

export default function SellerLayout({ children }: LayoutProps<'/'>) {
  return (
    <RoleGuard allowedRoles={[USER_ROLE.SELLER]}>
      {/* Menu đọc pathname nên cần Suspense ở các trang có tham số động. */}
      <Suspense>
        <DashboardLayout area="seller">{children}</DashboardLayout>
      </Suspense>
    </RoleGuard>
  );
}
