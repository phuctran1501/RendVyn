'use client';

import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion';
import { useState } from 'react';
import { HERO_SCENES } from '@/constants/home';
import { clamp } from '@/components/home/hero/scroll-math';
import { cn } from '@/lib/utils';

/** Đổi p thành vị trí 0-1 trên thước: các vạch cách đều, đoạn giữa hai cảnh nội suy tuyến tính. */
function rulerFraction(p: number) {
  const last = HERO_SCENES.length - 1;
  for (let i = 0; i < last; i += 1) {
    const from = HERO_SCENES[i].p;
    const to = HERO_SCENES[i + 1].p;
    if (p < to) return (i + clamp((p - from) / (to - from))) / last;
  }
  return 1;
}

function activeScene(p: number) {
  let active = 0;
  HERO_SCENES.forEach((scene, index) => {
    if (p >= scene.p - 0.05) active = index;
  });
  return active;
}

/** Phần thước chừa trên và dưới (px), vạch 1 và 5 nằm ở hai đầu phần còn lại. */
const PAD = 20;
const LENGTH = 300 - PAD * 2;
// Vạch chia nhỏ cách 6px, ngắn 6px: màu line-strong của token.
const MINOR_TICKS =
  'bg-[repeating-linear-gradient(to_bottom,var(--color-line-strong)_0_1px,transparent_1px_6px)]';

interface HeroRulerProps {
  p: MotionValue<number>;
  onSelect: (scene: number) => void;
}

/** Thước cảnh: thanh dọc trắng bên trái ở desktop, thanh ngang mảnh 3px ở mép trên khung phòng khi màn hẹp. */
export function HeroRuler({ p, onSelect }: HeroRulerProps) {
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, 'change', (value) => setActive(activeScene(value)));
  const fill = useTransform(p, (value) => `${rulerFraction(value) * 100}%`);
  const fillStyle = { '--ruler-fill': fill } as MotionStyle;

  return (
    <>
      <div
        aria-hidden
        className="absolute inset-x-0 top-[68px] z-30 h-[3px] bg-white/60 min-[901px]:hidden"
      >
        <motion.div
          style={fillStyle}
          className="h-full w-(--ruler-fill) bg-primary"
        />
      </div>
      <nav
        aria-label="Thước cảnh"
        className="absolute top-1/2 left-5 z-30 hidden h-[300px] w-11 -translate-y-1/2 rounded-full bg-white shadow-card min-[901px]:block"
      >
        <div
          className="absolute left-[3px] w-[3px] bg-line"
          style={{ top: PAD, height: LENGTH }}
        >
          <motion.div
            style={fillStyle}
            className="h-(--ruler-fill) w-full bg-primary"
          />
        </div>
        <div
          aria-hidden
          className={cn('absolute left-3 w-1.5', MINOR_TICKS)}
          style={{ top: PAD, height: LENGTH }}
        />
        {HERO_SCENES.map((scene, index) => (
          <button
            key={scene.id}
            type="button"
            aria-label={`Tới cảnh ${scene.id}`}
            aria-current={index === active ? 'step' : undefined}
            onClick={() => onSelect(scene.p)}
            style={{ top: PAD + (LENGTH * index) / (HERO_SCENES.length - 1) }}
            className="absolute left-0 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center rounded-control focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
          >
            <span aria-hidden className="ml-2.5 h-0.5 w-3.5 bg-ink" />
            <span
              className={cn(
                'ml-1 text-[0.75rem] leading-none',
                index === active
                  ? 'font-bold text-primary'
                  : 'font-semibold text-ink-strong',
              )}
            >
              {scene.id}
            </span>
          </button>
        ))}
      </nav>
    </>
  );
}
