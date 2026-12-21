/**
 * Trạng thái tài khoản người dùng dùng chung toàn hệ thống (khớp schema.prisma và docs/business/enum.md).
 */
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  LOCKED = 'LOCKED',
}
