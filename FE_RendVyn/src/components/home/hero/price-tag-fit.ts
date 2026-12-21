import { HERO_PRICE_TAG_FX as fx } from '@/constants/home-price-tags';

/** Nhãn phải phủ lên kim ít nhất từng này (px) ở hai đầu. */
const NEEDLE_MARGIN = 8;
/** Khoảng cách tối thiểu (px) giữa nhãn và khối chữ cảnh 6; kim còn lại tối thiểu NEEDLE_MIN. */
const COPY_GAP = 12;
const NEEDLE_MIN = 6;
const SHIFT_MAX = 120;
const SHIFT_STEP = 12;
const NEEDLE_FLIP_MAX = 72;
const NEEDLE_FLIP_STEP = 6;

export interface Fit {
  /** Độ lệch ngang của nhãn so với kim (px, theo hệ khung phòng chưa phóng). */
  shift: number;
  /** Độ dời xuống của nhãn (px, theo hệ khung phòng chưa phóng) để tránh khối chữ cảnh 6. */
  drop: number;
  /** Độ dài kim (px) khi nhãn lật xuống dưới chấm; 0 là nhãn nằm trên chấm. */
  below: number;
  hidden: boolean;
  /** Vùng nhãn chiếm (px khung phòng) để các nhãn đặt sau né. */
  rect?: Rect;
}

export interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface FitInput {
  dx: number;
  dy: number;
  size: { w: number; h: number };
  scale: number;
  /** Vùng nhìn thấy: [trái, phải, cao, thấp] theo px của khung phòng. */
  bounds: { left: number; right: number; top: number; bottom: number };
  /** Dòng chữ, nút của cảnh 6 và các nhãn đã đặt trước. */
  copies: Rect[];
}

const hitsAny = (
  copies: Rect[],
  left: number,
  top: number,
  w: number,
  h: number,
) =>
  copies.filter(
    (rect) =>
      left < rect.right + COPY_GAP &&
      left + w > rect.left - COPY_GAP &&
      top < rect.bottom + COPY_GAP &&
      top + h > rect.top - COPY_GAP,
  );

function shifts(): number[] {
  const list = [0];
  for (let s = SHIFT_STEP; s <= SHIFT_MAX; s += SHIFT_STEP) list.push(s, -s);
  return list;
}

/**
 * Tìm chỗ đặt nhãn: ưu tiên dời ngang trong ±120px, rồi dời nhãn xuống bằng cách lật xuống dưới chấm
 * với kim kéo dài tới 72px. Chỉ ẩn khi không chỗ nào hợp lệ.
 */
export function fitPriceTag({
  dx,
  dy,
  size,
  scale,
  bounds,
  copies,
}: FitInput): Fit {
  const w = size.w * scale;
  const h = size.h * scale;
  const ideal = dx - w / 2;
  const dotOut = dx < bounds.left || dx > bounds.right || dy > bounds.bottom;
  const hiddenFit: Fit = { shift: 0, drop: 0, below: 0, hidden: true };
  if (dotOut) return hiddenFit;

  const place = (shift: number) => {
    const placed = Math.min(
      Math.max(ideal + shift * scale, bounds.left),
      bounds.right - w,
    );
    const inside =
      dx >= placed + NEEDLE_MARGIN * scale &&
      dx <= placed + w - NEEDLE_MARGIN * scale;
    return { placed, inside };
  };

  const baseTop = dy + scale * (fx.dot / 2 - (size.h + fx.needle + fx.dot));
  for (const s of shifts()) {
    const { placed, inside } = place(s);
    if (!inside || baseTop < bounds.top) continue;
    const hits = hitsAny(copies, placed, baseTop, w, h);
    const lowest = Math.max(...hits.map((rect) => rect.bottom), 0);
    const drop = hits.length ? (lowest + COPY_GAP - baseTop) / scale : 0;
    const top = baseTop + drop * scale;
    if (drop > fx.needle - NEEDLE_MIN) continue;
    if (hits.length && hitsAny(copies, placed, top, w, h).length) continue;
    return {
      shift: (placed - ideal) / scale,
      drop,
      below: 0,
      hidden: false,
      rect: { left: placed, right: placed + w, top, bottom: top + h },
    };
  }

  for (let n = fx.needle; n <= NEEDLE_FLIP_MAX; n += NEEDLE_FLIP_STEP) {
    const top = dy + scale * (fx.dot / 2 + n);
    if (top + h > bounds.bottom) break;
    for (const s of shifts()) {
      const { placed, inside } = place(s);
      if (!inside || hitsAny(copies, placed, top, w, h).length) continue;
      return {
        shift: (placed - ideal) / scale,
        drop: 0,
        below: n,
        hidden: false,
        rect: { left: placed, right: placed + w, top, bottom: top + h },
      };
    }
  }
  return hiddenFit;
}
