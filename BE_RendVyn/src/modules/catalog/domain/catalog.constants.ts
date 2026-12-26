/**
 * Giới hạn phân trang và validate của module catalog (khớp docs/api-spec/modules/catalog.md).
 */
export const CATALOG_LIMITS = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 100,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 80,
  SLUG_MAX_LENGTH: 100,
  QUERY_MAX_LENGTH: 100,
  STYLE_TAG_MAX_LENGTH: 50,
  LOGO_URL_MAX_LENGTH: 500,
  COMPARE_MIN_ITEMS: 2,
  COMPARE_MAX_ITEMS: 4,
  SLUG_PATTERN: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
} as const;

/**
 * Cách sắp xếp danh sách sản phẩm công khai.
 */
export const PRODUCT_SORTS = [
  'newest',
  'price_asc',
  'price_desc',
  'popular',
] as const;

export type ProductSort = (typeof PRODUCT_SORTS)[number];

export const DEFAULT_PRODUCT_SORT: ProductSort = 'newest';

/**
 * Loại media dùng làm ảnh đại diện sản phẩm.
 */
export const PRODUCT_MEDIA_TYPES = {
  IMAGE: 'IMAGE',
  MODEL_3D: 'MODEL_3D',
} as const;

/**
 * Mã lỗi nghiệp vụ của module catalog.
 */
export const CATALOG_ERROR_CODES = {
  CATEGORY_NOT_FOUND: 'CATEGORY_NOT_FOUND',
  CATEGORY_PARENT_NOT_FOUND: 'CATEGORY_PARENT_NOT_FOUND',
  CATEGORY_PARENT_INVALID: 'CATEGORY_PARENT_INVALID',
  CATEGORY_SLUG_EXISTS: 'CATEGORY_SLUG_EXISTS',
  CATEGORY_IN_USE: 'CATEGORY_IN_USE',
  BRAND_NOT_FOUND: 'BRAND_NOT_FOUND',
  BRAND_ALREADY_EXISTS: 'BRAND_ALREADY_EXISTS',
  BRAND_IN_USE: 'BRAND_IN_USE',
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  PRICE_RANGE_INVALID: 'PRICE_RANGE_INVALID',
  INVALID_ID: 'INVALID_ID',
  SLUG_INVALID: 'SLUG_INVALID',
} as const;

/**
 * Thông báo trả về người dùng (tiếng Việt có dấu).
 */
export const CATALOG_MESSAGES = {
  CATEGORY_CREATED: 'Đã tạo danh mục',
  CATEGORY_UPDATED: 'Đã cập nhật danh mục',
  CATEGORY_DELETED: 'Đã xóa danh mục',
  BRAND_CREATED: 'Đã tạo thương hiệu',
  BRAND_UPDATED: 'Đã cập nhật thương hiệu',
  BRAND_DELETED: 'Đã xóa thương hiệu',

  CATEGORY_NOT_FOUND: 'Không tìm thấy danh mục',
  CATEGORY_PARENT_NOT_FOUND: 'Không tìm thấy danh mục cha',
  CATEGORY_PARENT_INVALID:
    'Danh mục cha không hợp lệ: không được chọn chính nó hoặc danh mục con của nó',
  CATEGORY_SLUG_EXISTS: 'Đường dẫn (slug) danh mục đã tồn tại',
  CATEGORY_IN_USE: 'Không thể xóa danh mục đang có sản phẩm hoặc danh mục con',
  BRAND_NOT_FOUND: 'Không tìm thấy thương hiệu',
  BRAND_ALREADY_EXISTS: 'Tên hoặc đường dẫn (slug) thương hiệu đã tồn tại',
  BRAND_IN_USE: 'Không thể xóa thương hiệu đang gắn với sản phẩm',
  PRODUCT_NOT_FOUND: 'Không tìm thấy sản phẩm',
  PRICE_RANGE_INVALID: 'Giá tối thiểu không được lớn hơn giá tối đa',
  INVALID_ID: 'Mã định danh không hợp lệ',
  SLUG_INVALID:
    'Không tạo được đường dẫn (slug) từ tên, vui lòng nhập slug gồm chữ thường, số và dấu gạch ngang',
  COMPARE_IDS_INVALID:
    'Cần từ 2 đến 4 mã sản phẩm hợp lệ, cách nhau bởi dấu phẩy',
} as const;
