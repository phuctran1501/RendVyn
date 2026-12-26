/**
 * Ràng buộc độ dài các trường của module users.
 */
export const USERS_LIMITS = {
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 100,
  RECIPIENT_NAME_MIN: 2,
  RECIPIENT_NAME_MAX: 100,
  PROVINCE_CODE_MIN: 1,
  PROVINCE_CODE_MAX: 20,
  DISTRICT_NAME_MAX: 100,
  WARD_NAME_MIN: 2,
  WARD_NAME_MAX: 100,
  STREET_ADDRESS_MIN: 3,
  STREET_ADDRESS_MAX: 200,
  REASON_MAX: 500,
  AVATAR_URL_MAX: 500,
} as const;

/**
 * Biểu thức chính quy validate dùng chung trong module users.
 */
export const USERS_PATTERNS = {
  VIETNAM_PHONE: /^0\d{9}$/,
  HTTP_URL: /^https?:\/\/.+/i,
} as const;

/**
 * Cấu hình phân trang mặc định cho wishlist và quản trị người dùng.
 */
export const USERS_PAGINATION = {
  DEFAULT_PAGE: 1,
  WISHLIST_DEFAULT_LIMIT: 12,
  ADMIN_DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

/**
 * Mã lỗi nghiệp vụ chuẩn của module users (khớp docs/api-spec/modules/users.md).
 */
export const USERS_ERROR_CODES = {
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  ADDRESS_NOT_FOUND: 'ADDRESS_NOT_FOUND',
  ADDRESS_FORBIDDEN: 'ADDRESS_FORBIDDEN',
  PRODUCT_NOT_AVAILABLE: 'PRODUCT_NOT_AVAILABLE',
  WISHLIST_ITEM_ALREADY_EXISTS: 'WISHLIST_ITEM_ALREADY_EXISTS',
  WISHLIST_ITEM_NOT_FOUND: 'WISHLIST_ITEM_NOT_FOUND',
  CANNOT_CHANGE_OWN_STATUS: 'CANNOT_CHANGE_OWN_STATUS',
  USER_STATUS_UNCHANGED: 'USER_STATUS_UNCHANGED',
} as const;

/**
 * Thông báo trả về cho người dùng và lỗi nghiệp vụ (tiếng Việt có dấu, khớp users.md).
 */
export const USERS_MESSAGES = {
  PROFILE_UPDATED: 'Cập nhật hồ sơ thành công',
  ADDRESS_CREATED: 'Đã thêm địa chỉ nhận hàng',
  ADDRESS_UPDATED: 'Cập nhật địa chỉ nhận hàng thành công',
  ADDRESS_DELETED: 'Đã xóa địa chỉ nhận hàng',
  WISHLIST_ADDED: 'Đã thêm vào danh sách yêu thích',
  WISHLIST_REMOVED: 'Đã bỏ khỏi danh sách yêu thích',
  USER_STATUS_UPDATED: 'Cập nhật trạng thái tài khoản thành công',

  PHONE_INVALID: 'Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0',
  AVATAR_URL_INVALID:
    'URL ảnh đại diện phải bắt đầu bằng http:// hoặc https://',

  USER_NOT_FOUND: 'Không tìm thấy tài khoản người dùng',
  ADDRESS_NOT_FOUND: 'Không tìm thấy địa chỉ nhận hàng',
  ADDRESS_FORBIDDEN: 'Bạn không có quyền thao tác với địa chỉ này',
  PRODUCT_NOT_AVAILABLE: 'Sản phẩm không tồn tại hoặc hiện không khả dụng',
  WISHLIST_ITEM_ALREADY_EXISTS: 'Sản phẩm đã có trong danh sách yêu thích',
  WISHLIST_ITEM_NOT_FOUND: 'Sản phẩm không có trong danh sách yêu thích',
  CANNOT_CHANGE_OWN_STATUS:
    'Không thể tự thay đổi trạng thái tài khoản của chính mình',
  USER_STATUS_UNCHANGED: 'Trạng thái tài khoản không thay đổi',
} as const;
