import { Home } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BackButton } from '@/components/common/BackButton';
import { ErrorPageCard } from '@/components/common/ErrorPageCard';
import { Button } from '@/components/ui/button';
import { AUTH_MESSAGES } from '@/constants/auth';
import { ROUTES } from '@/constants/routes';

export const metadata: Metadata = { title: 'Không đủ quyền truy cập' };

export default function ForbiddenPage() {
  return (
    <ErrorPageCard
      icon="shield-alert"
      code="403"
      title="Không đủ quyền truy cập"
      description={AUTH_MESSAGES.FORBIDDEN_DESCRIPTION}
      actions={
        <>
          <Button asChild className="w-full whitespace-nowrap sm:w-auto">
            <Link href={ROUTES.HOME}>
              <Home aria-hidden strokeWidth={1.5} />
              Về trang chủ
            </Link>
          </Button>
          <BackButton preferAccountWhenAuthenticated />
        </>
      }
    />
  );
}
