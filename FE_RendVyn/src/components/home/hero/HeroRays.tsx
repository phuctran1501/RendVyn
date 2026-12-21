'use client';

import { motion, type MotionValue } from 'framer-motion';

/*
 * Ba tia nắng: màu trắng ấm là hiệu ứng ánh sáng của cảnh, không thuộc bảng token giao diện.
 * Xoay 15-19 độ, blur 14px, hoà trộn soft-light.
 */
const RAYS = [
  { left: 2, width: 9, rotate: -15 },
  { left: 11, width: 6, rotate: -17 },
  { left: 19, width: 11, rotate: -19 },
] as const;
const RAY_GRADIENT =
  'linear-gradient(to bottom, hsl(42 100% 96% / 0), hsl(42 100% 96% / 0.9) 30%, hsl(42 100% 96% / 0))';

/** Ba tia nắng, độ đậm do cảnh điều khiển. */
export function HeroRays({ opacity }: { opacity: MotionValue<number> }) {
  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="absolute inset-0 overflow-hidden mix-blend-soft-light"
    >
      {RAYS.map((ray) => (
        <div
          key={ray.left}
          className="absolute -top-[10%] h-[130%] origin-top blur-[14px]"
          style={{
            left: `${ray.left}%`,
            width: `${ray.width}%`,
            rotate: `${ray.rotate}deg`,
            background: RAY_GRADIENT,
          }}
        />
      ))}
    </motion.div>
  );
}
