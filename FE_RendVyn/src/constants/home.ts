/** Đích của nút "Bỏ qua" ở hero trang chủ. */
export const HOME_PRODUCTS_ID = 'san-pham-noi-bat';

// TODO: nạp cảnh 3D mẫu đè lên cảnh ảnh này khi có trình xem 3D (T-34).

const HERO_IMAGE_DIR = '/images/home';

export const HERO_ROOM_IMAGES = {
  empty: `${HERO_IMAGE_DIR}/room-empty.jpg`,
  furnished: `${HERO_IMAGE_DIR}/room-furnished.jpg`,
  width: 2048,
  height: 1024,
} as const;

/** Hệ toạ độ của "sân khấu" 2:1, mọi vị trí đồ và đường đo tính theo hệ này. */
export const HERO_STAGE = { width: 1024, height: 512 } as const;

/** Chiều cao header dính ở desktop (px). Phải khớp `top-[61px]` và `calc(100svh-61px)` ở HomeHero. */
export const HERO_HEADER_PX = 61;

/**
 * Sân khấu 2:1 phủ kín khung kiểu cover: rộng bằng max(khung, 2 x chiều cao khung).
 * Chỉ áp ở desktop khi không giảm chuyển động.
 */
export const HERO_STAGE_FIT_CLASS =
  'motion-safe:lg:absolute motion-safe:lg:top-1/2 motion-safe:lg:left-1/2 motion-safe:lg:aspect-[2/1] motion-safe:lg:h-auto motion-safe:lg:w-[max(100%,calc(200svh-122px))] motion-safe:lg:-translate-x-1/2 motion-safe:lg:-translate-y-1/2';

/** Mốc tiến độ cuộn (0 đến 1) của đoạn khung được ghim. */
export const HERO_SCROLL = {
  /** Khối chữ mờ đi trước khi thảm xuất hiện. */
  textFade: [0.08, 0.16] as number[],
  /** Cảnh phủ ảnh phòng đủ đồ để che vết ghép, rồi giữ nguyên tới hết đoạn ghim. */
  furnishedFade: [0.88, 0.95] as number[],
  /** Độ trượt từ trên xuống khi đồ vào chỗ, tính theo chiều cao của chính món đồ. */
  itemOffset: '-20%',
} as const;

type Box = readonly [left: number, top: number, width: number, height: number];

export interface HeroItem {
  id: string;
  src: string;
  /** Kích thước ảnh gốc, dùng cho next/image. */
  size: readonly [width: number, height: number];
  box: Box;
  /** Đoạn tiến độ cuộn mà món đồ hiện ra. */
  range: number[];
}

export const HERO_ITEMS: readonly HeroItem[] = [
  {
    id: 'rug',
    src: `${HERO_IMAGE_DIR}/rug.png`,
    size: [1492, 190],
    box: [151, 356, 746, 95],
    // Ảnh thảm dính vệt chân sofa ở mép sau nên thảm và sofa phải vào cùng lúc.
    range: [0.2, 0.32],
  },
  {
    id: 'sofa',
    src: `${HERO_IMAGE_DIR}/sofa.png`,
    size: [790, 250],
    box: [332, 239, 395, 125],
    range: [0.2, 0.32],
  },
  {
    id: 'plant',
    src: `${HERO_IMAGE_DIR}/plant.png`,
    size: [259, 430],
    box: [196.5, 135, 129.5, 215],
    range: [0.4, 0.48],
  },
  {
    id: 'armchair',
    src: `${HERO_IMAGE_DIR}/armchair.png`,
    size: [334, 280],
    box: [95, 263, 167, 140],
    range: [0.5, 0.58],
  },
  {
    id: 'floor-lamp',
    src: `${HERO_IMAGE_DIR}/floor-lamp.png`,
    size: [120, 392],
    box: [737, 157, 60, 196],
    range: [0.6, 0.67],
  },
  {
    id: 'sideboard',
    src: `${HERO_IMAGE_DIR}/sideboard.png`,
    size: [256, 405],
    box: [896, 190.5, 128, 202.5],
    range: [0.69, 0.76],
  },
  {
    id: 'round-table',
    src: `${HERO_IMAGE_DIR}/round-table.png`,
    size: [392, 266],
    box: [426, 280, 196, 133],
    range: [0.78, 0.86],
  },
];

export interface HeroDimension {
  id: string;
  /** Đường và hai đầu mút, toạ độ hệ HERO_STAGE. */
  path: string;
  label: string;
  /** Tâm nhãn số. */
  labelAt: number[];
  /** Độ mờ theo tiến độ cuộn: mốc vào và giá trị tương ứng. */
  fade: { input: number[]; output: number[] };
}

export const HERO_DIMENSIONS: readonly HeroDimension[] = [
  {
    id: 'wall',
    path: 'M226 74v10M870 74v10M226 79H870',
    label: '420 cm',
    labelAt: [548, 79],
    fade: { input: [0.14, 0.2], output: [1, 0] },
  },
  {
    id: 'height',
    path: 'M223 92h10M223 322h10M228 92V322',
    label: '270 cm',
    labelAt: [228, 207],
    fade: { input: [0.14, 0.2], output: [1, 0] },
  },
  {
    id: 'sofa',
    path: 'M334 222v10M725 222v10M334 227H725',
    label: '228 cm',
    labelAt: [529.5, 227],
    fade: { input: [0.32, 0.38], output: [0, 1] },
  },
];
