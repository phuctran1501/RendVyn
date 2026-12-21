'use client';

import {
  useAnimationFrame,
  useMotionValue,
  type MotionValue,
} from 'framer-motion';
import { useCallback, type RefObject } from 'react';
import { clamp } from '@/components/home/hero/scroll-math';
import { HERO_P_MAX, HERO_P_SMOOTHING } from '@/constants/home';

/** Đo khung sticky: vị trí dính (px từ mép trên màn hình) và quãng cuộn mà khung được ghim. */
function measure(section: HTMLElement, frame: HTMLElement) {
  const rect = section.getBoundingClientRect();
  const stickyTop = Number.parseFloat(getComputedStyle(frame).top) || 0;
  const travel = Math.max(1, rect.height - frame.offsetHeight);
  return { rect, stickyTop, travel };
}

/**
 * Tiến độ p (0 tới HERO_P_MAX) của đoạn mở đầu, làm mượt mỗi khung hình.
 * p = 0 khi khung bắt đầu dính, p = HERO_P_MAX khi khung hết dính.
 * Trả thêm hàm cuộn mượt tới một giá trị p.
 */
export function useHeroProgress(
  sectionRef: RefObject<HTMLElement | null>,
  frameRef: RefObject<HTMLElement | null>,
  enabled: boolean,
): { p: MotionValue<number>; scrollToP: (target: number) => void } {
  const p = useMotionValue(0);

  useAnimationFrame(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!enabled || !section || !frame) return;
    const { rect, stickyTop, travel } = measure(section, frame);
    const target = clamp((stickyTop - rect.top) / travel) * HERO_P_MAX;
    const current = p.get();
    const next = current + (target - current) * HERO_P_SMOOTHING;
    p.set(Math.abs(target - next) < 0.0005 ? target : next);
  });

  const scrollToP = useCallback(
    (target: number) => {
      const section = sectionRef.current;
      const frame = frameRef.current;
      if (!section || !frame) return;
      const { rect, stickyTop, travel } = measure(section, frame);
      const top =
        window.scrollY +
        rect.top -
        stickyTop +
        clamp(target / HERO_P_MAX) * travel;
      window.scrollTo({ top, behavior: enabled ? 'smooth' : 'auto' });
    },
    [sectionRef, frameRef, enabled],
  );

  return { p, scrollToP };
}
