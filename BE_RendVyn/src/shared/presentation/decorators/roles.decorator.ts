import { SetMetadata } from '@nestjs/common';
import { Role } from '../../domain/role.enum';

export const ROLES_METADATA_KEY = 'roles';

/**
 * Khai báo danh sách vai trò được phép truy cập endpoint (kết hợp `RolesGuard`).
 */
export const Roles = (...roles: Role[]) =>
  SetMetadata(ROLES_METADATA_KEY, roles);
