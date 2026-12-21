import { ROUTES } from '@/constants/routes';

/** Tham số lấy sản phẩm nổi bật, khớp GET /api/products. */
export const HOME_PRODUCT_PARAMS = { sort: 'popular', limit: 8 } as const;

export const HOME_PRODUCT_GRID_CLASS =
  'grid grid-cols-1 gap-5 min-[560px]:grid-cols-2 lg:grid-cols-3';

/** Đường mượt dùng chung cho thước đo, trùng easeSmooth của đoạn mở đầu. */
export const HOME_RULER_EASE = [0.22, 0.8, 0.24, 1] as const;

export const HOME_RULER_FX = {
  /** Thời gian vẽ một thước, giây. */
  drawSeconds: 0.9,
  /** Thước dọc vẽ trễ hơn thước ngang, giây. */
  verticalDelay: 0.12,
  /** Nhãn cm hiện khi nét đã được một nửa, giây. */
  labelDelay: 0.45,
  retractSeconds: 0.25,
} as const;

export const HOME_CART_FLY = {
  durationMs: 850,
  endScale: 0.04,
  rotateDeg: -8,
  /** Độ vồng của đường bay, tính theo khoảng cách bay. */
  arc: 0.28,
  /** Thời gian nhãn nút "Đã thêm vào giỏ" giữ lại. */
  addedLabelMs: 1400,
  bounceMs: 380,
} as const;

/** Selector icon giỏ: link giỏ ở header và ở bottom nav. */
export const HOME_CART_LINK_SELECTOR = `a[href="${ROUTES.CART}"]`;

export const HOME_ADD_HINTS = {
  login: 'Đăng nhập để thêm sản phẩm vào giỏ hàng.',
  chooseVariant: 'Chọn màu, chất liệu trước khi thêm vào giỏ',
  soldOut: 'Sản phẩm tạm hết hàng',
} as const;
