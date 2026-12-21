/** Hằng của cảnh 4 (ngửa phòng thành mặt bằng) và cảnh 5 (chọn set đồ theo shop). */

export type HeroShopId = 'A' | 'B' | 'C';

export const HERO_FLIP = {
  /** Đi xuống: p vào khoảng này thì phòng ngả ra sau. Quay về: khoảng còn lại. */
  into: [3.25, 3.62] as const,
  back: [4.15, 4.45] as const,
  perspective: 1400,
  translateY: 14,
  rotateX: 64,
  shrink: 0.28,
  blur: 7,
  /** Gốc xoay của khung phòng (tỉ lệ 0-1). */
  origin: { x: 0.5, y: 0.88 },
  /** Phòng mờ đi khi u đi trong khoảng này. */
  roomFade: [0.45, 0.95] as const,
  /** Mặt bằng hiện và đi từ trạng thái nằm nghiêng về thẳng khi u đi trong khoảng này. */
  planShow: [0.4, 0.92] as const,
  planFrom: { rotateX: -60, translateY: -16, scale: 0.72 },
  /** Mặt bằng nghiêng nhẹ theo chuột (độ khi chuột lệch tối đa nửa màn). */
  planTiltY: 4,
  planTiltX: 3,
} as const;

/** Cảnh 5: bảng danh sách shop và chữ hiện, tắt theo p. */
export const HERO_PLAN_PANEL = {
  enter: [3.45, 3.6] as const,
  exit: [4.15, 4.3] as const,
  lift: 16,
} as const;

export interface HeroShop {
  id: HeroShopId;
  name: string;
  items: string;
  delivery: string;
  /** Phí giao (đồng). */
  fee: number;
}

/** Dữ liệu minh hoạ cố định của phòng mẫu ở cảnh 5, không phải đơn hàng thật. */
export const HERO_SHOPS: readonly HeroShop[] = [
  {
    id: 'A',
    name: 'Nhà Mây',
    items: 'Sofa, ghế bành, thảm',
    delivery: '2–4 ngày',
    fee: 180000,
  },
  {
    id: 'B',
    name: 'Mộc An',
    items: 'Bàn tròn, kệ thấp',
    delivery: '3–5 ngày',
    fee: 220000,
  },
  {
    id: 'C',
    name: 'Đèn Hiên',
    items: 'Đèn sàn',
    delivery: '1–2 ngày',
    fee: 45000,
  },
];

/** Tổng cả phòng gồm phí giao (đồng), số minh hoạ của phòng mẫu. */
export const HERO_SHOPS_TOTAL = 33415000;

/** Cuộn tới đoạn p nào thì chọn shop đó; ngoài các đoạn thì không chọn. */
export const HERO_SHOP_RANGES: readonly {
  shop: HeroShopId;
  from: number;
  to: number;
}[] = [
  { shop: 'A', from: 3.68, to: 3.84 },
  { shop: 'B', from: 3.84, to: 3.97 },
  { shop: 'C', from: 3.97, to: 4.06 },
];

/** Hiệu ứng khi chọn shop, theo thời gian. */
export const HERO_SHOP_FX = {
  dimOpacity: 0.35,
  dimDuration: 0.45,
  popStagger: 0.06,
  popDuration: 0.5,
  badgeDuration: 0.3,
} as const;
