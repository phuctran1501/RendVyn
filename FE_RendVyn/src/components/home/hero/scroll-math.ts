/** Hàm toán dùng chung cho các cảnh cuộn ở đoạn mở đầu trang chủ. */

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;

/** Tiến độ 0 đến 1 khi p đi từ a đến b, ngoài khoảng thì giữ 0 hoặc 1. */
export const seg = (p: number, a: number, b: number) =>
  clamp((p - a) / (b - a));

/** Dựng hàm easing từ cubic-bezier(x1, y1, x2, y2) giống CSS. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const coord = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  const slope = (t: number, a: number, b: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t ** 2;

  return (x: number) => {
    if (x <= 0 || x >= 1) return clamp(x);
    let t = x;
    for (let i = 0; i < 6; i += 1) {
      const dx = coord(t, x1, x2) - x;
      const d = slope(t, x1, x2);
      if (Math.abs(dx) < 1e-5 || d === 0) break;
      t = clamp(t - dx / d);
    }
    return coord(t, y1, y2);
  };
}

/** Mượt: dùng cho hầu hết chuyển động. */
export const easeSmooth = cubicBezier(0.22, 0.8, 0.24, 1);

/** Nảy: ease-out-back, overshoot 1.3. Dùng cho đồ rơi và nhãn bật lên. */
export const easeBack = (x: number) => {
  const c1 = 1.3;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};

/** Vào-ra: ease-in-out cubic, dùng cho camera. */
export const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;

/** Bơm hạt giống cố định, giúp vị trí bụi giống nhau ở server và client. */
export function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
