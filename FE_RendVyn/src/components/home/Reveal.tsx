'use client';

import {
  motion,
  useAnimationControls,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionPreset } from '@/hooks/useMotionPreset';

/**
 * Khối hiện ra một lần khi cuộn tới, chỉ dùng ở trang chủ.
 * HTML từ server luôn hiện đủ (không JS, giảm chuyển động vẫn đọc được). Chỉ khối nằm dưới màn hình
 * lúc tải xong mới được ẩn đi rồi hiện bằng preset, khối đang thấy thì giữ nguyên để không nháy.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const reveal = useMotionPreset('reveal');
  const shouldReduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  useEffect(() => {
    if (shouldReduce) {
      controls.set({ opacity: 1, y: 0 });
      return;
    }
    if (isInView) {
      void controls.start('visible');
      return;
    }
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top >= window.innerHeight) controls.set('hidden');
  }, [controls, isInView, shouldReduce]);

  return (
    <motion.div ref={ref} variants={reveal} animate={controls}>
      {children}
    </motion.div>
  );
}
