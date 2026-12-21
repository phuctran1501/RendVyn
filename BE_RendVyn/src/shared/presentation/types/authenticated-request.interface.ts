import type { Request } from 'express';
import { Role } from '../../domain/role.enum';
import { UserStatus } from '../../domain/user-status.enum';

/**
 * Thông tin người dùng đã xác thực gắn vào `request.user` bởi `JwtAuthGuard`.
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  roles: Role[];
  status: UserStatus;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
  cookies: Record<string, string | undefined>;
}
