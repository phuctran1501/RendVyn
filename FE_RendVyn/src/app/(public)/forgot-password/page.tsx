import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { GuestOnlyGuard } from '@/components/layout/RouteGuards';

export const metadata: Metadata = { title: 'Quên mật khẩu' };

export default function ForgotPasswordPage() {
  return (
    <GuestOnlyGuard>
      <ForgotPasswordForm />
    </GuestOnlyGuard>
  );
}
