export const QUERY_KEYS = {
  /** Tiền tố chung: invalidate khóa này làm mới cả danh sách lẫn số chưa đọc. */
  NOTIFICATIONS: ['notifications'],
  NOTIFICATIONS_UNREAD: ['notifications', 'unread-count'],

  CATEGORIES: ['categories'],
  BRANDS: ['brands'],
  /** Tiền tố chung của danh sách, so sánh và chi tiết sản phẩm. */
  PRODUCTS: ['products'],
  PRODUCT_LIST: (params: object) => ['products', 'list', params],
  PRODUCT_COMPARE: (ids: string[]) => ['products', 'compare', ids],
  PRODUCT_DETAIL: (slug: string) => ['products', 'detail', slug],
  PRODUCT_REVIEWS: (productId: string) => ['reviews', productId],
  WISHLIST: ['wishlist'],
  CART: ['cart'],
  MY_SHOP: ['shops', 'me'],
} as const;
