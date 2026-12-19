import { RoleGuard } from '@/components/layout/RouteGuards';
import { ShopLayout } from '@/components/layout/ShopLayout';
import { USER_ROLE } from '@/constants/roles';

export default function CustomerLayout({ children }: LayoutProps<'/'>) {
  return (
    <ShopLayout>
      <RoleGuard allowedRoles={[USER_ROLE.CUSTOMER]}>{children}</RoleGuard>
    </ShopLayout>
  );
}
