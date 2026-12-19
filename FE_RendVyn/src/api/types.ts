import type { UserRole } from '@/constants/roles';
import type { UserStatus } from '@/constants/statuses';

// Khớp docs/api-spec/api-conventions.md.
export interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  errorCode?: string;
  errors?: { field: string; message: string }[];
}

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  roles: UserRole[];
  status: UserStatus;
  /** Chỉ có trong GET /api/users/me, không có trong response đăng nhập. */
  emailVerifiedAt?: string | null;
}
