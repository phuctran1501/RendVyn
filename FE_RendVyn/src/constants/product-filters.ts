// Giá trị sort và tên tham số khớp GET /api/products trong catalog.md.
export const PRODUCT_SORT = {
  newest: 'Mới nhất',
  popular: 'Phổ biến',
  price_asc: 'Giá tăng dần',
  price_desc: 'Giá giảm dần',
} as const;
export type ProductSort = keyof typeof PRODUCT_SORT;

export const DEFAULT_PRODUCT_SORT: ProductSort = 'newest';

export const PRODUCT_FILTER_KEYS = [
  'categoryId',
  'brandId',
  'minPriceVnd',
  'maxPriceVnd',
  'maxWidthCm',
  'maxDepthCm',
  'maxHeightCm',
] as const;
export type ProductFilterKey = (typeof PRODUCT_FILTER_KEYS)[number];
export type ProductFilters = Record<ProductFilterKey, string>;

export const PRODUCTS_PER_PAGE = 12;
export const MAX_KEYWORD_LENGTH = 100;

export const COMPARE_PARAM = 'ids';
export const MIN_COMPARE = 2;
export const MAX_COMPARE = 4;

/** Có trong spec trang /products nhưng API chưa có giá trị sort tương ứng, chỉ hiện ở dạng khóa. */
export const UNSUPPORTED_SORT_LABEL = 'Đánh giá cao (sắp có)';
