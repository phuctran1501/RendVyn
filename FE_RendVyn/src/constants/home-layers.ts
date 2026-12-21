type Box = readonly [left: number, top: number, width: number, height: number];

export interface HeroLayer {
  name: string;
  /** Kích thước ảnh gốc (px), dùng cho tỉ lệ khung. */
  size: readonly [width: number, height: number];
  /** Vị trí theo % của khung phòng 2:1. */
  box: Box;
  /** Giá trị p bắt đầu rơi. */
  start: number;
  shadow?: {
    left: number;
    top: number;
    width: number;
    /** Kích thước ảnh bóng (px), đọc từ file, dùng cho tỉ lệ khung. */
    size: readonly [width: number, height: number];
  };
}

/** Mỗi món rơi trong khoảng này của p. */
export const HERO_DROP = {
  span: 0.26,
  /** Khung nét đứt hiện trước khi rơi và tắt dần sau khi chạm sàn. */
  previewLead: 0.1,
  previewOut: 0.14,
  /** Đoạn ép nhẹ khi chạm sàn và vòng sóng, tính từ lúc chạm. */
  settle: 0.15,
  tilt: 4,
} as const;

/** Các lớp đồ theo thứ tự xếp chồng (thảm dưới cùng). Nguồn: docs/ui-ux/home-effects.md. */
export const HERO_LAYERS: readonly HeroLayer[] = [
  {
    name: 'tham',
    size: [1492, 190],
    box: [14.746, 69.531, 72.852, 18.555],
    start: 1.02,
  },
  {
    name: 'sofa',
    size: [790, 250],
    box: [32.422, 46.68, 38.574, 24.414],
    start: 1.1,
    shadow: { left: 30.879, top: 64.941, width: 41.66, size: [853, 126] },
  },
  {
    name: 'cay',
    size: [259, 430],
    box: [19.189, 26.367, 12.646, 41.992],
    start: 1.22,
    shadow: { left: 18.684, top: 66.357, width: 13.658, size: [279, 41] },
  },
  {
    name: 'ghe-banh',
    size: [334, 280],
    box: [9.277, 51.367, 16.309, 27.344],
    start: 1.3,
    shadow: { left: 8.625, top: 76.123, width: 17.613, size: [360, 53] },
  },
  {
    name: 'den-san',
    size: [120, 392],
    box: [71.973, 30.664, 5.859, 38.281],
    start: 1.4,
    shadow: { left: 71.738, top: 67.773, width: 6.328, size: [129, 24] },
  },
  {
    name: 'ke-thap',
    size: [256, 405],
    box: [87.5, 37.207, 12.5, 39.551],
    start: 1.48,
    shadow: { left: 88.013, top: 73.535, width: 11.475, size: [235, 34] },
  },
  {
    name: 'ban-tron',
    size: [392, 266],
    box: [41.602, 54.688, 19.141, 25.977],
    start: 1.6,
    shadow: { left: 40.836, top: 77.637, width: 20.672, size: [423, 62] },
  },
];

export interface HeroItemDimension {
  /** Tên lớp mà đường đo thuộc về. */
  layer: string;
  label: string;
  /** Hai đầu đường đo theo % khung phòng: x1, y1, x2, y2. */
  line: readonly [x1: number, y1: number, x2: number, y2: number];
  /** Đoạn p mà nét được vẽ. */
  range: readonly [from: number, to: number];
  /** Nhãn nằm ngoài vùng nhìn thấy khi màn hẹp thì ẩn cả đường đo. */
  hideOnNarrow?: boolean;
}

/** Tất cả đường đo của cảnh 2 mờ đi trong đoạn này. */
export const HERO_ITEM_DIMENSIONS_FADE = [2.22, 2.32] as const;

export const HERO_ITEM_DIMENSIONS: readonly HeroItemDimension[] = [
  {
    layer: 'tham',
    label: '300 cm',
    line: [14.746, 89.8, 87.598, 89.8],
    range: [1.3, 1.5],
    hideOnNarrow: true,
  },
  {
    layer: 'sofa',
    label: '228 cm',
    line: [32.422, 43.7, 70.996, 43.7],
    range: [1.36, 1.56],
  },
  {
    layer: 'ghe-banh',
    label: '82 cm',
    line: [9.277, 81.5, 25.586, 81.5],
    range: [1.56, 1.72],
    hideOnNarrow: true,
  },
  {
    layer: 'den-san',
    label: '160 cm',
    line: [78.6, 30.664, 78.6, 68.945],
    range: [1.66, 1.82],
  },
  {
    layer: 'ban-tron',
    label: 'Ø 100 cm',
    line: [41.602, 83, 60.743, 83],
    range: [1.78, 1.92],
  },
];
