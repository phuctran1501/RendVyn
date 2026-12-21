'use client';

import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { useState } from 'react';
import { HERO_SHOP_RANGES, type HeroShopId } from '@/constants/home-plan';

function shopAt(p: number): HeroShopId | null {
  return (
    HERO_SHOP_RANGES.find((range) => p >= range.from && p < range.to)?.shop ??
    null
  );
}

/**
 * Shop đang chọn ở cảnh 5: theo cuộn, nhưng rê chuột hoặc focus vào một dòng shop thì chọn ngay
 * (ghi đè cuộn). Rời chuột hoặc blur thì trả về theo cuộn.
 */
export function useShopSelection(p: MotionValue<number>) {
  const [byScroll, setByScroll] = useState<HeroShopId | null>(null);
  const [pointed, setPointed] = useState<HeroShopId | null>(null);
  useMotionValueEvent(p, 'change', (value) => setByScroll(shopAt(value)));

  return { active: pointed ?? byScroll, point: setPointed };
}
