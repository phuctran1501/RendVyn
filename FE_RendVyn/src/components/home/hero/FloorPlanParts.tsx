'use client';

// Màu minh hoạ chép từ mat-bang.svg của thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).
import { motion, useAnimationControls } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { easeBack } from '@/components/home/hero/scroll-math';
import { HERO_SHOP_FX, type HeroShopId } from '@/constants/home-plan';

/** Mỗi món/huy hiệu xoay quanh tâm của chính nó. */
const CENTERED = {
  transformBox: 'fill-box',
  transformOrigin: 'center',
} as const;

/** Chạy hiệu ứng một lần khi `selected` chuyển từ false sang true. */
function usePlayWhenSelected(
  selected: boolean,
  play: (controls: ReturnType<typeof useAnimationControls>) => void,
) {
  const controls = useAnimationControls();
  const was = useRef(false);
  useEffect(() => {
    if (selected && !was.current) play(controls);
    was.current = selected;
  }, [selected, controls, play]);
  return controls;
}

interface ItemProps {
  selected: boolean;
  index: number;
  filter?: string;
  children: ReactNode;
}

/** Món đồ: khi shop được chọn thì bật lên (scale 0.92 đến 1, trôi 6 đơn vị) lần lượt, easing nảy. */
export function FloorItem({ selected, index, filter, children }: ItemProps) {
  const controls = usePlayWhenSelected(selected, (anim) => {
    void anim.start({
      scale: [0.92, 1],
      y: [6, 0],
      transition: {
        duration: HERO_SHOP_FX.popDuration,
        delay: index * HERO_SHOP_FX.popStagger,
        ease: easeBack,
      },
    });
  });
  return (
    <motion.g animate={controls} filter={filter} style={CENTERED}>
      {children}
    </motion.g>
  );
}

/** Huy hiệu chữ cái: nhún một lần (1, 1.2, 1) khi shop được chọn. */
export function Badge({
  x,
  y,
  letter,
  selected,
}: {
  x: number;
  y: number;
  letter: string;
  selected: boolean;
}) {
  const controls = usePlayWhenSelected(selected, (anim) => {
    void anim.start({
      scale: [1, 1.2, 1],
      transition: { duration: HERO_SHOP_FX.badgeDuration },
    });
  });
  return (
    <motion.g animate={controls} style={CENTERED}>
      <circle cx={x} cy={y} r="11" fill="#5A6773" />
      <text
        x={x}
        y={y + 4}
        fontFamily="Be Vietnam Pro, sans-serif"
        fontWeight="600"
        fontSize="11.5"
        textAnchor="middle"
        fill="#fff"
      >
        {letter}
      </text>
    </motion.g>
  );
}

/** Nhóm của một shop: mờ xuống khi có shop khác được chọn. */
export function ShopGroup({
  shop,
  active,
  animated,
  children,
}: {
  shop: HeroShopId;
  active: HeroShopId | null;
  animated: boolean;
  children: ReactNode;
}) {
  const dimmed = active !== null && active !== shop;
  return (
    <motion.g
      data-shop={shop}
      animate={{ opacity: dimmed ? HERO_SHOP_FX.dimOpacity : 1 }}
      transition={{ duration: animated ? HERO_SHOP_FX.dimDuration : 0 }}
    >
      {children}
    </motion.g>
  );
}
