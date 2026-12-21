'use client';

import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { useState } from 'react';
import {
  HERO_DEFAULT_PALETTE,
  HERO_PALETTE_SCENE,
  type HeroPaletteId,
} from '@/constants/home-palette';

function autoPalette(p: number): HeroPaletteId {
  const step = HERO_PALETTE_SCENE.auto.find((item) => p >= item.from);
  return step ? step.palette : HERO_DEFAULT_PALETTE;
}

/**
 * Bảng màu đang chọn: tự đổi theo p (cuộn ngược thì đổi ngược), bấm chọn thì tắt tự đổi tới khi tải lại trang.
 * Cảnh 6 sau này dùng lại `palette`.
 */
export function useHeroPalette(p: MotionValue<number>) {
  const [auto, setAuto] = useState<HeroPaletteId>(HERO_DEFAULT_PALETTE);
  const [chosen, setChosen] = useState<HeroPaletteId | null>(null);
  useMotionValueEvent(p, 'change', (value) => setAuto(autoPalette(value)));

  return { palette: chosen ?? auto, select: setChosen };
}
