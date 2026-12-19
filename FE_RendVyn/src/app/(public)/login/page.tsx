import type { Metadata } from 'next';
import { PagePlaceholder } from '@/components/common/PagePlaceholder';
import { GuestOnlyGuard } from '@/components/layout/RouteGuards';

export const metadata: Metadata = { title: 'Đăng nhập' };

export default function LoginPage() {
  return (
    <GuestOnlyGuard>
      <PagePlaceholder title="Đăng nhập" />
    </GuestOnlyGuard>
  );
}
