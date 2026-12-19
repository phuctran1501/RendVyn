// Khớp docs/ui-ux/page-map.md. Trang động là hàm nhận slug hoặc id.
export const ROUTES = {
  // (public)
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_COMPARE: '/products/compare',
  PRODUCT_DETAIL: (slug: string) => `/products/${slug}`,
  SHOP_DETAIL: (slug: string) => `/shops/${slug}`,
  SAMPLE_ROOMS: '/sample-rooms',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  FORBIDDEN: '/403',

  // (authenticated)
  ACCOUNT: '/account',
  NOTIFICATIONS: '/account/notifications',

  // (customer)
  CART: '/cart',
  CHECKOUT: '/checkout',
  CHECKOUT_RESULT: '/checkout/result',
  ADDRESSES: '/account/addresses',
  WISHLIST: '/account/wishlist',
  ORDERS: '/account/orders',
  ORDER_DETAIL: (id: string) => `/account/orders/${id}`,
  RETURNS: '/account/returns',
  DISPUTES: '/account/disputes',
  DISPUTE_DETAIL: (id: string) => `/account/disputes/${id}`,
  BECOME_SELLER: '/account/become-seller',
  ROOMS: '/rooms',
  ROOM_NEW: '/rooms/new',
  ROOM_CONFIRM: (id: string) => `/rooms/${id}/confirm`,
  ROOM_STUDIO: (id: string) => `/rooms/${id}`,

  // (seller)
  SELLER: '/seller',
  SELLER_SHOP: '/seller/shop',
  SELLER_PRODUCTS: '/seller/products',
  SELLER_PRODUCT_NEW: '/seller/products/new',
  SELLER_PRODUCT_EDIT: (id: string) => `/seller/products/${id}`,
  SELLER_ORDERS: '/seller/orders',
  SELLER_ORDER_DETAIL: (id: string) => `/seller/orders/${id}`,
  SELLER_RETURNS: '/seller/returns',
  SELLER_DISPUTES: '/seller/disputes',
  SELLER_DISPUTE_DETAIL: (id: string) => `/seller/disputes/${id}`,
  SELLER_PROMOTIONS: '/seller/promotions',

  // (admin)
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_SHOPS: '/admin/shops',
  ADMIN_CATALOG: '/admin/catalog',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_PAYMENTS: '/admin/payments',
  ADMIN_PROMOTIONS: '/admin/promotions',
  ADMIN_REVIEWS: '/admin/reviews',
  ADMIN_DISPUTES: '/admin/disputes',
  ADMIN_DISPUTE_DETAIL: (id: string) => `/admin/disputes/${id}`,
  ADMIN_SAMPLE_ROOMS: '/admin/sample-rooms',
} as const;
