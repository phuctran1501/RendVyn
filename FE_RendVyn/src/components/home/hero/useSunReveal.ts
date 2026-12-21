import {
  animate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useEffect, useState } from 'react';
import { seg } from '@/components/home/hero/scroll-math';
import { HERO_INTRO } from '@/constants/home';

/** Cảnh 1: nắng quét mở lớp tối (mask), tia nắng mờ dần theo cuộn; `sunDone` khi nắng quét xong. */
export function useSunReveal(started: boolean, p: MotionValue<number>) {
  const [sunDone, setSunDone] = useState(false);
  const sun = useMotionValue(0);
  const [rayOffFrom, rayOffTo] = HERO_INTRO.raysOff;

  useEffect(() => {
    if (!started) return;
    const controls = animate(sun, 1, {
      duration: HERO_INTRO.sunDuration,
      delay: HERO_INTRO.sunDelay,
      ease: 'linear',
      onComplete: () => setSunDone(true),
    });
    return () => controls.stop();
  }, [sun, started]);

  // Mép nắng đi từ -40% tới 100% theo chiều xiên 101 độ; bên trái mép là vùng đã sáng.
  const mask = useTransform(
    sun,
    (value) =>
      `linear-gradient(101deg, transparent ${value * 140 - 40}%, black ${value * 140}%)`,
  );
  const raysOpacity = useTransform(
    [sun, p],
    ([s, value]: number[]) =>
      Math.min(1, s * 1.6) * (1 - seg(value, rayOffFrom, rayOffTo)) * 0.7,
  );

  return { sunDone, mask, raysOpacity };
}
