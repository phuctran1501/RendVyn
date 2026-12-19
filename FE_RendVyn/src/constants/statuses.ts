// Giá trị khớp docs/business/enum.md, tông màu khớp bảng mục 3 trong DESIGN_SYSTEM.md.
// Enum không có tông màu nằm ở enums.ts.

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface StatusMeta {
  label: string;
  tone: StatusTone;
}

const defineStatuses = <T extends Record<string, StatusMeta>>(statuses: T) =>
  statuses;

export const USER_STATUS = defineStatuses({
  ACTIVE: { label: 'Đang hoạt động', tone: 'success' },
  LOCKED: { label: 'Đã khóa', tone: 'danger' },
});
export type UserStatus = keyof typeof USER_STATUS;

export const SHOP_APPROVAL_STATUS = defineStatuses({
  PENDING_APPROVAL: { label: 'Chờ duyệt', tone: 'warning' },
  APPROVED: { label: 'Đã duyệt', tone: 'success' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
  SUSPENDED: { label: 'Tạm khóa', tone: 'danger' },
});
export type ShopApprovalStatus = keyof typeof SHOP_APPROVAL_STATUS;

export const PRODUCT_STATUS = defineStatuses({
  PENDING_REVIEW: { label: 'Chờ kiểm duyệt', tone: 'warning' },
  ACTIVE: { label: 'Đang bán', tone: 'success' },
  REJECTED: { label: 'Không đạt duyệt', tone: 'danger' },
  INACTIVE: { label: 'Tạm ẩn', tone: 'neutral' },
  DISCONTINUED: { label: 'Ngừng kinh doanh', tone: 'neutral' },
});
export type ProductStatus = keyof typeof PRODUCT_STATUS;

export const ORDER_STATUS = defineStatuses({
  PENDING_CONFIRMATION: { label: 'Chờ xác nhận', tone: 'warning' },
  CONFIRMED: { label: 'Đã xác nhận', tone: 'info' },
  PREPARING: { label: 'Đang chuẩn bị hàng', tone: 'info' },
  SHIPPING: { label: 'Đang giao', tone: 'info' },
  DELIVERED: { label: 'Đã giao', tone: 'success' },
  COMPLETED: { label: 'Hoàn thành', tone: 'success' },
  CANCELLED: { label: 'Đã hủy', tone: 'danger' },
  DELIVERY_FAILED: { label: 'Giao thất bại', tone: 'danger' },
  RETURNED_TO_SELLER: { label: 'Đã hoàn về shop', tone: 'neutral' },
});
export type OrderStatus = keyof typeof ORDER_STATUS;

export const PAYMENT_STATUS = defineStatuses({
  PENDING: { label: 'Chờ thanh toán', tone: 'warning' },
  PAID: { label: 'Đã thanh toán', tone: 'success' },
  FAILED: { label: 'Thanh toán thất bại', tone: 'danger' },
  EXPIRED: { label: 'Hết hạn thanh toán', tone: 'danger' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
  PARTIALLY_REFUNDED: { label: 'Đã hoàn một phần', tone: 'info' },
  REFUNDED: { label: 'Đã hoàn tiền', tone: 'info' },
});
export type PaymentStatus = keyof typeof PAYMENT_STATUS;

export const REFUND_STATUS = defineStatuses({
  PENDING: { label: 'Chờ hoàn tiền', tone: 'warning' },
  SUCCEEDED: { label: 'Hoàn tiền thành công', tone: 'success' },
  FAILED: { label: 'Hoàn tiền thất bại', tone: 'danger' },
});
export type RefundStatus = keyof typeof REFUND_STATUS;

export const RETURN_REQUEST_STATUS = defineStatuses({
  PENDING: { label: 'Chờ shop xử lý', tone: 'warning' },
  APPROVED: { label: 'Đã chấp thuận', tone: 'info' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
  ITEM_RETURNED: { label: 'Shop đã nhận hàng trả', tone: 'info' },
  COMPLETED: { label: 'Hoàn tất', tone: 'success' },
});
export type ReturnRequestStatus = keyof typeof RETURN_REQUEST_STATUS;

export const DISPUTE_STATUS = defineStatuses({
  OPEN: { label: 'Mới mở', tone: 'danger' },
  UNDER_REVIEW: { label: 'Đang xem xét', tone: 'info' },
  RESOLVED: { label: 'Đã có quyết định', tone: 'success' },
  CLOSED: { label: 'Đã đóng', tone: 'neutral' },
});
export type DisputeStatus = keyof typeof DISPUTE_STATUS;

export const ROOM_SPACE_STATUS = defineStatuses({
  DRAFT: { label: 'Bản nháp', tone: 'neutral' },
  CAPTURING: { label: 'Đang thu thập ảnh', tone: 'info' },
  PROCESSING: { label: 'Đang dựng 3D', tone: 'info' },
  NEEDS_MORE_INPUT: { label: 'Cần bổ sung ảnh', tone: 'warning' },
  PENDING_CONFIRMATION: { label: 'Chờ xác nhận kích thước', tone: 'warning' },
  CONFIRMED: { label: 'Đã xác nhận', tone: 'success' },
  FAILED: { label: 'Dựng 3D thất bại', tone: 'danger' },
  DELETED: { label: 'Đã xóa', tone: 'neutral' },
});
export type RoomSpaceStatus = keyof typeof ROOM_SPACE_STATUS;
