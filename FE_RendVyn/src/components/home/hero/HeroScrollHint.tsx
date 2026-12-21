'use client';

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { easeSmooth, seg } from '@/components/home/hero/scroll-math';
import { HERO_INTRO } from '@/constants/home';

/** Dòng gợi ý cuộn ở đáy khung, chỉ desktop: hiện sau hai nút, mờ đi khi bắt đầu cuộn. */
export function HeroScrollHint({
  p,
  started,
}: {
  p: MotionValue<number>;
  started: boolean;
}) {
  const reduced = useReducedMotion();
  const opacity = useTransform(p, (value) => 1 - seg(value, 0.05, 0.3));

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 min-[901px]:block"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={started ? { opacity: 1 } : undefined}
        transition={{
          duration: 0.6,
          delay: HERO_INTRO.hintAt,
          ease: easeSmooth,
        }}
        className="flex items-center gap-2 text-label text-ink-strong"
      >
        Cuộn để dọn đồ vào nhà
        <motion.span
          animate={reduced ? undefined : { y: [0, 4, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex"
        >
          <ArrowDown strokeWidth={1.5} className="size-4" />
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
