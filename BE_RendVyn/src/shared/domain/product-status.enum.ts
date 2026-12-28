/**
 * Trạng thái sản phẩm dùng chung toàn hệ thống (khớp schema.prisma và docs/business/enum.md).
 */
export enum ProductStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  ACTIVE = 'ACTIVE',
  REJECTED = 'REJECTED',
  INACTIVE = 'INACTIVE',
  DISCONTINUED = 'DISCONTINUED',
}
