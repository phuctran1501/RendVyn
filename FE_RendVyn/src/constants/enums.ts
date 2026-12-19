// Enum trong docs/business/enum.md chưa có tông màu ở DESIGN_SYSTEM.md, chỉ khai báo nhãn.

export const PRODUCT_VARIANT_STATUS = {
  ACTIVE: 'Đang bán',
  INACTIVE: 'Tạm ngừng bán',
} as const;
export type ProductVariantStatus = keyof typeof PRODUCT_VARIANT_STATUS;

export const REVIEW_MODERATION_STATUS = {
  VISIBLE: 'Đang hiển thị',
  REPORTED: 'Bị báo cáo',
  HIDDEN: 'Đã ẩn',
} as const;
export type ReviewModerationStatus = keyof typeof REVIEW_MODERATION_STATUS;

export const SCAN_IMAGE_STATUS = {
  CAPTURED: 'Đã chụp',
  REJECTED_QUALITY: 'Ảnh không đạt',
  STORED_TEMPORARILY: 'Đang lưu tạm',
  PURGED: 'Đã xóa',
} as const;
export type ScanImageStatus = keyof typeof SCAN_IMAGE_STATUS;

export const ROOM_CREATION_METHOD = {
  MANUAL_BUILDER: 'Tự nhập kích thước',
  IMAGE_UPLOAD: 'Tải ảnh lên',
  GUIDED_SCAN: 'Quét có hướng dẫn',
} as const;
export type RoomCreationMethod = keyof typeof ROOM_CREATION_METHOD;

export const DESIGN_ITEM_OWNERSHIP = {
  OWNED: 'Đồ đã có',
  TO_BUY: 'Dự định mua',
} as const;
export type DesignItemOwnership = keyof typeof DESIGN_ITEM_OWNERSHIP;

export const PAYMENT_METHOD = {
  COD: 'Thanh toán khi nhận hàng',
  ONLINE_SANDBOX: 'Thanh toán trực tuyến',
} as const;
export type PaymentMethod = keyof typeof PAYMENT_METHOD;

export const REFUND_METHOD = {
  STRIPE: 'Hoàn qua Stripe',
  MANUAL_BANK_TRANSFER: 'Chuyển khoản thủ công',
} as const;
export type RefundMethod = keyof typeof REFUND_METHOD;

export const DISCOUNT_TYPE = {
  FIXED_AMOUNT: 'Giảm số tiền cố định',
  PERCENTAGE: 'Giảm theo phần trăm',
} as const;
export type DiscountType = keyof typeof DISCOUNT_TYPE;

export const PROMOTION_SCOPE = {
  SHOP: 'Mã của shop',
  PLATFORM: 'Mã toàn sàn',
} as const;
export type PromotionScope = keyof typeof PROMOTION_SCOPE;

export const NOTIFICATION_TYPE = {
  NEW_ORDER_FOR_SELLER: 'Đơn hàng mới',
  PAYMENT_SUCCEEDED: 'Thanh toán thành công',
  PAYMENT_FAILED: 'Thanh toán thất bại',
  ORDER_STATUS_CHANGED: 'Cập nhật đơn hàng',
  ORDER_CANCELLED: 'Đơn hàng bị hủy',
  RETURN_REQUEST_CREATED: 'Yêu cầu trả hàng mới',
  RETURN_REFUND_PROCESSED: 'Kết quả trả hàng, hoàn tiền',
  SHOP_PENDING_APPROVAL: 'Cửa hàng chờ duyệt',
  SHOP_APPROVAL_UPDATED: 'Kết quả duyệt cửa hàng',
  PRODUCT_APPROVAL_UPDATED: 'Kết quả duyệt sản phẩm',
  DISPUTE_OPENED: 'Tranh chấp mới',
  DISPUTE_UPDATED: 'Cập nhật tranh chấp',
} as const;
export type NotificationType = keyof typeof NOTIFICATION_TYPE;
