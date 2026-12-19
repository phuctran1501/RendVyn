import { AccountLayout } from '@/components/layout/AccountLayout';
import { AuthGuard } from '@/components/layout/RouteGuards';
import { ShopLayout } from '@/components/layout/ShopLayout';

export default function AuthenticatedLayout({ children }: LayoutProps<'/'>) {
  return (
    <ShopLayout>
      <AuthGuard>
        <AccountLayout>{children}</AccountLayout>
      </AuthGuard>
    </ShopLayout>
  );
}
