/** Cảnh 6: nhãn giá từng món của phòng mẫu. */

export interface HeroPriceTag {
  /** Tên lớp trong HERO_LAYERS mà nhãn chỉ vào. */
  layer: string;
  name: string;
  /** Giá (đồng). */
  price: number;
  /** Chấm chỉ vào món, theo % khung phòng 2:1: [x, y]. */
  dot: readonly [x: number, y: number];
  /** Màn hẹp (<=900px) cắt mất hai bên khung phòng nên ẩn nhãn này. */
  hideOnNarrow?: boolean;
  /** Chấm riêng cho màn hẹp để hai nhãn không chồng nhau. */
  narrowDot?: readonly [x: number, y: number];
}

/**
 * Dữ liệu minh hoạ của phòng mẫu, không phải sản phẩm trong CSDL. Tổng 32.970.000 đồng,
 * cộng 445.000 đồng phí giao ở cảnh 5 ra 33.415.000 đồng.
 */
export const HERO_PRICE_TAGS: readonly HeroPriceTag[] = [
  {
    layer: 'tham',
    name: 'Thảm Mây Sợi',
    price: 4200000,
    dot: [68, 83.5],
    hideOnNarrow: true,
  },
  {
    layer: 'sofa',
    name: 'Sofa Sương 3 chỗ',
    price: 12490000,
    dot: [45, 52],
    narrowDot: [38, 48],
  },
  {
    layer: 'ghe-banh',
    name: 'Ghế bành Cuội',
    price: 5890000,
    dot: [17.4, 53.6],
    hideOnNarrow: true,
  },
  {
    layer: 'den-san',
    name: 'Đèn sàn Trụ',
    price: 1890000,
    dot: [74.9, 35.3],
    hideOnNarrow: true,
  },
  {
    layer: 'ke-thap',
    name: 'Kệ thấp Hiên',
    price: 5210000,
    dot: [88.5, 39.6],
    hideOnNarrow: true,
  },
  { layer: 'ban-tron', name: 'Bàn tròn Sồi', price: 3290000, dot: [51.2, 65] },
];

/** Nhãn bật lên lần lượt theo p: nhãn i bắt đầu ở start + i x step, kéo dài span. */
export const HERO_PRICE_TAG_FX = {
  start: 4.5,
  step: 0.05,
  span: 0.12,
  needle: 18,
  dot: 9,
  rise: 30,
  /** Vùng an toàn của khung nhìn (px) khi tự canh nhãn: chừa trái cho thước cảnh ở desktop. */
  safeLeft: 88,
  safeLeftNarrow: 12,
  safeRight: 16,
  safeTop: 8,
  safeBottom: 8,
} as const;
