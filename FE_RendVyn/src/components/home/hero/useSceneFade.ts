'use client';

import { useTransform, type MotionValue } from 'framer-motion';
import { seg } from '@/components/home/hero/scroll-math';
import {
  useTextDrift,
  type HeroParallax,
} from '@/components/home/hero/useHeroParallax';

/**
 * Hiện và tắt một khối chữ theo khoảng p: opacity, trôi lên khi hiện, trôi ngược chiều nhẹ theo chuột,
 * và visibility hidden khi mờ hẳn để không focus hay bấm nhầm.
 */
export function useSceneFade(
  p: MotionValue<number>,
  parallax: HeroParallax,
  enter: readonly [number, number],
  exit: readonly [number, number],
  lift: number,
) {
  const drift = useTextDrift(parallax);
  const opacity = useTransform(
    p,
    (value) => seg(value, ...enter) * (1 - seg(value, ...exit)),
  );
  const rise = useTransform(p, (value) => lift * (1 - seg(value, ...enter)));
  const y = useTransform([rise, drift.y], ([a, b]: number[]) => a + b);
  const visibility = useTransform(opacity, (value) =>
    value > 0 ? 'visible' : 'hidden',
  );
  return { opacity, x: drift.x, y, visibility };
}
