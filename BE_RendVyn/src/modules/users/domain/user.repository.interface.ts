import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';

/**
 * Token DI cho repository quản lý hồ sơ và tài khoản người dùng.
 */
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserProfileRecord {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  roles: Role[];
  status: UserStatus;
  emailVerifiedAt: Date | null;
}

export interface AdminUserItemRecord {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  roles: Role[];
  status: UserStatus;
  emailVerifiedAt: Date | null;
  createdAt: Date;
}

export interface UpdateProfileInput {
  fullName?: string;
  phone?: string | null;
  avatarUrl?: string | null;
}

export interface ListAdminUsersFilter {
  page: number;
  limit: number;
  search?: string;
  role?: Role;
  status?: UserStatus;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

/**
 * Port truy cập dữ liệu người dùng (thuần TS, không phụ thuộc Prisma).
 */
export interface IUserRepository {
  findProfileById(
    userId: string,
    tx?: TransactionContext,
  ): Promise<UserProfileRecord | null>;
  updateProfile(
    userId: string,
    input: UpdateProfileInput,
    tx?: TransactionContext,
  ): Promise<UserProfileRecord>;
  listAdminUsers(
    filter: ListAdminUsersFilter,
  ): Promise<PaginatedResult<AdminUserItemRecord>>;
  updateStatus(
    userId: string,
    status: UserStatus,
    tx?: TransactionContext,
  ): Promise<UserProfileRecord>;
  revokeAllRefreshTokens(
    userId: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void>;
}
