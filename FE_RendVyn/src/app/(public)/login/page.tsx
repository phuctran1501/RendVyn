import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { GuestOnlyGuard } from '@/components/layout/RouteGuards';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = { title: 'Đăng nhập' };

function LoginCardFallback() {
  return (
    <section className="flex flex-1 items-center justify-center bg-page px-4 py-10 md:py-16">
      <Card className="shadow-card w-full max-w-[420px] gap-6 p-6 md:p-8">
        <Skeleton className="mx-auto h-8 w-40" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full rounded-full" />
      </Card>
    </section>
  );
}

export default function LoginPage() {
  return (
    <GuestOnlyGuard>
      <Suspense fallback={<LoginCardFallback />}>
        <LoginForm />
      </Suspense>
    </GuestOnlyGuard>
  );
}
