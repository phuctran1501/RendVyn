import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { GuestOnlyGuard } from '@/components/layout/RouteGuards';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = { title: 'Đăng ký tài khoản' };

function RegisterCardFallback() {
  return (
    <section className="flex flex-1 items-center justify-center bg-page px-4 py-10 md:py-16">
      <Card className="shadow-card w-full max-w-[460px] gap-6 p-6 md:p-8">
        <Skeleton className="mx-auto h-8 w-44" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full rounded-full" />
      </Card>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <GuestOnlyGuard>
      <Suspense fallback={<RegisterCardFallback />}>
        <RegisterForm />
      </Suspense>
    </GuestOnlyGuard>
  );
}
