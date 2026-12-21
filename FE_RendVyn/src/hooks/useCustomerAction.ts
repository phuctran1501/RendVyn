'use client';

import { useRouter } from 'next/navigation';
import { USER_ROLE } from '@/constants/roles';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/api-error';
import { buildLoginUrl } from '@/utils/redirect';

/** Chặn sớm thao tác cần vai trò CUSTOMER để dẫn khách đi đăng nhập, quyền thật do BE kiểm tra. */
export function useCustomerAction() {
  const { status, error, isAuthenticated, hasRole } = useAuth();
  const { showInfo, showError } = useToast();
  const router = useRouter();

  const isCustomer = isAuthenticated && hasRole(USER_ROLE.CUSTOMER);

  /** Trả về true khi được làm tiếp. Bỏ trống returnTo thì đăng nhập xong quay lại trang đang xem. */
  const ensureCustomer = (loginHint: string, returnTo?: string) => {
    if (status === 'guest') {
      showInfo(loginHint);
      const { pathname, search } = window.location;
      router.push(buildLoginUrl(returnTo ?? `${pathname}${search}`));
    } else if (status === 'error') {
      showError(getErrorMessage(error));
    }
    return isCustomer;
  };

  return {
    isCustomer,
    /** Tài khoản không có vai trò CUSTOMER, ví dụ ADMIN, thì ẩn nút mua hàng. */
    canSeeCustomerActions: !isAuthenticated || isCustomer,
    ensureCustomer,
  };
}
