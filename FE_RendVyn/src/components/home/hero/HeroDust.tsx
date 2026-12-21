'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { seededRandom, seg } from '@/components/home/hero/scroll-math';

const DUST_COUNT = 70;

// Vị trí sinh bằng hạt giống cố định để server và client ra cùng kết quả.
const random = seededRandom(20240611);
const round = (value: number) => Math.round(value * 100) / 100;
const DOTS = Array.from({ length: DUST_COUNT }, () => ({
  left: round(random() * 100),
  top: round(random() * 100),
  size: round(0.4 + random() * 1.6),
  opacity: round(0.35 + random() * 0.5),
  driftX: round((random() - 0.5) * 40),
  driftY: round(-10 - random() * 30),
  duration: Math.round(12000 + random() * 14000),
  delay: -Math.round(random() * 12000),
}));

/** Bụi nắng: chấm trắng trôi chậm và nhấp nháy, chỉ ở cảnh 1-3, mờ đi khi p 2.9 tới 3.3. */
export function HeroDust({ p }: { p: MotionValue<number> }) {
  const opacity = useTransform(p, (value) => 1 - seg(value, 2.9, 3.3));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dots = containerRef.current?.children;
    if (!dots) return;
    const animations = Array.from(dots).map((dot, index) => {
      const spec = DOTS[index];
      return dot.animate(
        [
          { transform: 'translate(0, 0)', opacity: spec.opacity * 0.3 },
          {
            transform: `translate(${spec.driftX / 2}px, ${spec.driftY / 2}px)`,
            opacity: spec.opacity,
          },
          {
            transform: `translate(${spec.driftX}px, ${spec.driftY}px)`,
            opacity: spec.opacity * 0.3,
          },
        ],
        {
          duration: spec.duration,
          delay: spec.delay,
          iterations: Infinity,
          easing: 'ease-in-out',
        },
      );
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, []);

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-10 hidden min-[901px]:block"
    >
      <div ref={containerRef} className="absolute inset-0">
        {DOTS.map((dot) => (
          <span
            key={`${dot.left}-${dot.top}`}
            className="absolute rounded-full bg-white"
            style={{
              left: `${dot.left}%`,
              top: `${dot.top}%`,
              width: dot.size,
              height: dot.size,
              opacity: dot.opacity * 0.3,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
