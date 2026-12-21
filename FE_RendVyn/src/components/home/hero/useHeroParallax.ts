'use client';

import {
  useAnimationFrame,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useEffect, useRef } from 'react';
import { HERO_PARALLAX } from '@/constants/home';
import {
  clamp,
  easeSmooth,
  lerp,
  seg,
} from '@/components/home/hero/scroll-math';

export interface HeroParallax {
  /** Vị trí chuột chuẩn hoá -0.5 tới 0.5, đã nhân hệ số bật tắt theo p. */
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** Vị trí chuột chuẩn hoá đã làm mượt, không nhân hệ số p (mặt bằng cảnh 5 nghiêng nhẹ theo đây). */
  rawX: MotionValue<number>;
  rawY: MotionValue<number>;
}

const MOBILE_MAX_WIDTH = 900;

/** Hệ số bật tắt: 1 ở cảnh 1-3 và 5, 0 ở cảnh 4. */
function parallaxFactor(p: number) {
  const [offStart, offEnd, onStart, onEnd] = HERO_PARALLAX.offRange;
  const off = easeSmooth(seg(p, offStart, offEnd));
  const on = easeSmooth(seg(p, onStart, onEnd));
  return clamp(1 - off + on);
}

/**
 * Mouse parallax xoay cả phòng như một khối (không trượt từng món lệch nhau): theo yêu cầu của người dùng,
 * thay cho đặc tả cũ. Chỉ nhận chuột thật (pointerType mouse), tắt trên cảm ứng,
 * màn hẹp và khi giảm chuyển động. mx, my làm mượt bằng lerp mỗi khung hình.
 */
export function useHeroParallax(
  p: MotionValue<number>,
  enabled: boolean,
): HeroParallax {
  const target = useRef({ x: 0, y: 0 });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (window.innerWidth <= MOBILE_MAX_WIDTH) return;
      target.current = {
        x: event.clientX / window.innerWidth - 0.5,
        y: event.clientY / window.innerHeight - 0.5,
      };
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled]);

  useAnimationFrame(() => {
    if (!enabled) return;
    mx.set(lerp(mx.get(), target.current.x, HERO_PARALLAX.smoothing));
    my.set(lerp(my.get(), target.current.y, HERO_PARALLAX.smoothing));
    const factor = parallaxFactor(p.get());
    x.set(mx.get() * factor);
    y.set(my.get() * factor);
  });

  return { x, y, rawX: mx, rawY: my };
}

/** Độ trôi ngược chiều (px) của chữ cảnh, nhỏ để không rối khi phòng nghiêng. */
export function useTextDrift(parallax: HeroParallax) {
  const x = useTransform(
    parallax.x,
    (value) => value * HERO_PARALLAX.textShiftX,
  );
  const y = useTransform(
    parallax.y,
    (value) => value * HERO_PARALLAX.textShiftY,
  );
  return { x, y };
}
