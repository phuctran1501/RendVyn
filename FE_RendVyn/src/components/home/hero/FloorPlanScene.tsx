'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { flipProgress } from '@/components/home/hero/camera';
import { FloorPlan } from '@/components/home/hero/FloorPlan';
import { seg } from '@/components/home/hero/scroll-math';
import { HERO_PLAN_BOX_CLASS } from '@/components/home/hero/layout-classes';
import { type HeroParallax } from '@/components/home/hero/useHeroParallax';
import { HERO_FLIP, type HeroShopId } from '@/constants/home-plan';

interface FloorPlanSceneProps {
  p: MotionValue<number>;
  parallax: HeroParallax;
  active: HeroShopId | null;
}

/**
 * Mặt bằng của cảnh 4 và 5: hiện dần khi phòng ngả ra sau, đi từ nằm nghiêng về thẳng, trên nền đặc che phòng mờ.
 * Khi đã thẳng hẳn thì nghiêng nhẹ theo chuột (ngoại lệ so với việc tắt parallax ở cảnh 4).
 */
export function FloorPlanScene({ p, parallax, active }: FloorPlanSceneProps) {
  const show = useTransform(p, (value) =>
    seg(flipProgress(value), ...HERO_FLIP.planShow),
  );
  const visibility = useTransform(show, (f) => (f > 0 ? 'visible' : 'hidden'));
  const { planFrom } = HERO_FLIP;
  const rotateX = useTransform(
    [show, parallax.rawY],
    ([f, my]: number[]) =>
      planFrom.rotateX * (1 - f) - my * HERO_FLIP.planTiltX * 2 * f,
  );
  const rotateY = useTransform(
    [show, parallax.rawX],
    ([f, mx]: number[]) => mx * HERO_FLIP.planTiltY * 2 * f,
  );
  const y = useTransform(show, (f) => `${planFrom.translateY * (1 - f)}%`);
  const scale = useTransform(
    show,
    (f) => planFrom.scale + (1 - planFrom.scale) * f,
  );

  return (
    <motion.div
      style={{ visibility }}
      className="pointer-events-none absolute inset-0"
    >
      <motion.div
        style={{ opacity: show }}
        className="absolute inset-0 bg-page"
      />
      <motion.div
        style={{
          opacity: show,
          transformPerspective: HERO_FLIP.perspective,
          rotateX,
          rotateY,
          y,
          scale,
        }}
        className={HERO_PLAN_BOX_CLASS}
      >
        <FloorPlan active={active} />
      </motion.div>
    </motion.div>
  );
}
