import { ROOM_IMAGES } from '@/constants/home-images';
import type { HeroPaletteId } from '@/constants/home-palette';

/** Đích của nút "Bỏ qua" ở hero trang chủ. */
export const HOME_PRODUCTS_ID = 'san-pham-noi-bat';

/**
 * Khung sticky của hero phải khớp header nổi và bottom nav (components/layout/FloatingHeader, BottomNav):
 * header nổi đè lên cảnh nên khung bắt đầu từ mép trên; dưới md chỉ trừ bottom nav cao 4rem + 1px viền (65px).
 * Đổi chiều cao bottom nav thì sửa chuỗi class dưới đây.
 */
export const HERO_FRAME_CLASS =
  'sticky top-0 h-[calc(100svh-65px-env(safe-area-inset-bottom))] md:h-svh';

/** Thời gian chờ tối đa (ms) cho ảnh tối trước khi cảnh 1 tự chạy. */
export const HERO_IMAGE_WAIT_MS = 1200;

/** Tiến độ cuộn p của đoạn mở đầu đi từ 0 đến giá trị này. */
export const HERO_P_MAX = 5;

/** Hệ số làm mượt p mỗi khung hình. */
export const HERO_P_SMOOTHING = 0.11;

/** Ảnh phẳng phòng đủ đồ theo bảng màu (bản tĩnh khi giảm chuyển động). */
export const heroFurnishedSrc = (palette: HeroPaletteId) =>
  ROOM_IMAGES.furnished[palette];

export const HERO_IMAGES = {
  empty: ROOM_IMAGES.empty,
  emptyDark: ROOM_IMAGES.emptyDark,
  furnishedStatic: ROOM_IMAGES.furnished['suong-som'],
} as const;

export interface HeroScene {
  /** Số hiện trên thước cảnh. */
  id: number;
  /** Giá trị p khi cuộn tới cảnh này. */
  p: number;
}

/** Điểm tới của thước cảnh, đúng đặc tả mục 0. */
export const HERO_SCENES: readonly HeroScene[] = [
  { id: 1, p: 0 },
  { id: 2, p: 2 },
  { id: 3, p: 2.5 },
  { id: 4, p: 3.75 },
  { id: 5, p: 4.95 },
];

/**
 * Mouse parallax: cả căn phòng nghiêng như một khối 3D theo chuột (yêu cầu của người dùng, thay đặc tả
 * cũ trượt lệch từng lớp theo độ sâu). mx, my nằm trong -0.5 tới 0.5.
 */
export const HERO_PARALLAX = {
  smoothing: 0.06,
  /** Góc nghiêng (độ) khi mx hoặc my đạt 1; thực tế tối đa nửa giá trị này. */
  rotateY: 7,
  rotateX: 4,
  perspective: 1400,
  /** Khung phòng phóng sẵn để khi nghiêng tối đa không lộ mép ảnh. */
  roomScale: 1.09,
  /** Chữ cảnh trôi ngược chiều nhẹ: px khi mx hoặc my đạt 1 (tối đa nửa giá trị này). */
  textShiftX: 14,
  textShiftY: 6,
  /** Cảnh 4 và mặt bằng tắt parallax: p bắt đầu tắt, tắt hẳn, bắt đầu bật lại, bật hẳn. */
  offRange: [3.25, 3.4, 4.45, 4.6],
} as const;

/** Cảnh 1: mốc thời gian chạy tự động (giây) và mốc theo cuộn (p). */
export const HERO_INTRO = {
  sunDelay: 0.25,
  sunDuration: 3,
  titleStart: 0.5,
  wordStagger: 0.075,
  wordDuration: 1.1,
  descAt: 1.3,
  actionsAt: 1.5,
  /** Dòng gợi ý cuộn hiện sau hai nút. */
  hintAt: 1.9,
  textFade: [0.62, 0.86] as const,
  textLift: 44,
  raysOff: [1.7, 2.2] as const,
} as const;

/** Camera: zoom vào ở cảnh 1, thu về ở cảnh 2, rồi zoom nhẹ cuối cảnh 2 (mỗi đoạn easing vào-ra). */
export const HERO_CAMERA = {
  intro: [0, 0.9] as const,
  introZoom: 1.13,
  pullBack: [1.2, 1.5] as const,
  settle: [1.95, 2.2] as const,
  settleZoom: 1.08,
} as const;
