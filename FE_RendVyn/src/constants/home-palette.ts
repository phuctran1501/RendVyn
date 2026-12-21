import { PALETTE_LAYER_IMAGES } from '@/constants/home-images';

export type HeroPaletteId = 'suong-som' | 'dat-nung' | 'reu-khoi';

export interface HeroPalette {
  id: HeroPaletteId;
  name: string;
  description: string;
  /** Màu mẫu vật liệu (vải, gỗ, màu thứ ba), không phải màu giao diện. */
  swatches: readonly [string, string, string];
}

// Màu ô mẫu minh hoạ bảng màu ảnh thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).
export const HERO_PALETTES: readonly HeroPalette[] = [
  {
    id: 'suong-som',
    name: 'Sương sớm',
    description: 'Vải xanh xám, gỗ sồi sáng',
    swatches: ['#7890A0', '#C19B6C', '#E6E0D8'],
  },
  {
    id: 'dat-nung',
    name: 'Đất nung',
    description: 'Vải cam đất, gỗ óc chó',
    swatches: ['#B4694C', '#8A5E3F', '#E3D9CC'],
  },
  {
    id: 'reu-khoi',
    name: 'Rêu khói',
    description: 'Vải xanh rêu, gỗ hun khói',
    swatches: ['#6C7A5E', '#5B4536', '#BDBCB0'],
  },
];

export const HERO_DEFAULT_PALETTE: HeroPaletteId = 'suong-som';

/** Đường dẫn ảnh một món theo bảng màu. */
export const heroLayerSrc = (palette: HeroPaletteId, name: string) =>
  PALETTE_LAYER_IMAGES[palette][name];

/** Cảnh 3: bảng màu tự đổi theo cuộn, hiệu ứng đổi chạy theo thời gian. */
export const HERO_PALETTE_SCENE = {
  /** Từ giá trị p này trở lên dùng bảng màu tương ứng (giữ Rêu khói về sau). */
  auto: [
    { from: 2.96, palette: 'reu-khoi' },
    { from: 2.62, palette: 'dat-nung' },
  ] as const,
  /** Bắt đầu tải ảnh hai bảng còn lại để không tranh băng thông cảnh 1. */
  preloadAt: 1.6,
  /** Bộ phủ chỉ hiện từ khoảng p này, khi mọi món đã rơi xong. */
  overlayIn: [2.15, 2.3] as const,
  /** Bộ món đang rơi ẩn hẳn trong khoảng này, để lúc nghỉ chỉ còn một bộ món hiển thị. */
  baseHide: [2.28, 2.3] as const,
  duration: 1.3,
  ease: [0.5, 0.05, 0.2, 1] as const,
  /** Tâm vòng mở và vòng sáng, theo % khung phòng. */
  origin: { x: 52, y: 60 },
  clipRadius: 125,
  ringSize: 250,
  /** Bảng chọn và chữ cảnh 3 hiện và tắt theo khoảng p này. */
  enter: [2.34, 2.44] as const,
  exit: [3.22, 3.33] as const,
  lift: 16,
} as const;
