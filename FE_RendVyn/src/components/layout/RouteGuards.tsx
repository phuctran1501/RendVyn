'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import type { UserRole } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { buildLoginUrl, getPostLoginPath } from '@/utils/redirect';

// Chặn ở FE chỉ để điều hướng đúng chỗ, quyền thật do BE kiểm tra.

function GuardFallback() {
  const { status, error, retryRestore } = useAuth();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 lg:px-8">
      {status === 'error' ? (
        <ErrorState error={error} onRetry={retryRestore} />
      ) : (
        <LoadingSkeleton />
      )}
    </div>
  );
}

/** Trang đăng nhập, đăng ký, quên mật khẩu: đã đăng nhập thì chuyển đi. */
export function GuestOnlyGuard({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(getPostLoginPath(user));
  }, [user, router]);

  return isLoading || user ? <GuardFallback /> : children;
}

/** Chỉ cần đăng nhập, mọi vai trò đều vào được. */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { status, endReason } = useAuth();
  const router = useRouter();
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (status === 'authenticated') wasSignedIn.current = true;
    if (status !== 'guest') return;

    // Vừa chủ động đăng xuất hoặc bị khóa ngay tại trang này thì không hẹn quay lại.
    const leftOnPurpose = wasSignedIn.current && endReason !== 'expired';
    wasSignedIn.current = false;
    const { pathname, search } = window.location;
    router.replace(
      leftOnPurpose ? ROUTES.LOGIN : buildLoginUrl(`${pathname}${search}`),
    );
  }, [status, endReason, router]);

  return status === 'authenticated' ? children : <GuardFallback />;
}

function RoleCheck({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const { hasRole } = useAuth();
  const router = useRouter();
  const isAllowed = allowedRoles.some(hasRole);

  useEffect(() => {
    // Thiếu quyền: giữ nguyên phiên đăng nhập, không đăng xuất.
    if (!isAllowed) router.replace(ROUTES.FORBIDDEN);
  }, [isAllowed, router]);

  return isAllowed ? children : <GuardFallback />;
}

/** Đã đăng nhập và có ít nhất một vai trò trong allowedRoles. */
export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  return (
    <AuthGuard>
      <RoleCheck allowedRoles={allowedRoles}>{children}</RoleCheck>
    </AuthGuard>
  );
}
