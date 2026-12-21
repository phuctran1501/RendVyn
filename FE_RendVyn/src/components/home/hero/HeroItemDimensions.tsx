'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { easeSmooth, seg } from '@/components/home/hero/scroll-math';
import {
  HERO_ITEM_DIMENSIONS,
  HERO_ITEM_DIMENSIONS_FADE,
  type HeroItemDimension,
} from '@/constants/home-layers';
import { cn } from '@/lib/utils';

/** Nửa độ dài vạch đầu mút, tính theo hệ SVG 200x100. */
const TICK = 1.2;

/** Dựng đường đo (hai vạch đầu mút và nét chính) trong hệ SVG 200x100 từ toạ độ %. */
function dimensionPath([x1, y1, x2, y2]: HeroItemDimension['line']) {
  const [ax, bx] = [x1 * 2, x2 * 2];
  if (y1 === y2) {
    return `M${ax} ${y1 - TICK}v${TICK * 2}M${bx} ${y1 - TICK}v${TICK * 2}M${ax} ${y1}H${bx}`;
  }
  return `M${ax - TICK} ${y1}h${TICK * 2}M${ax - TICK} ${y2}h${TICK * 2}M${ax} ${y1}V${y2}`;
}

function ItemDimension({
  dimension,
  p,
}: {
  dimension: HeroItemDimension;
  p: MotionValue<number>;
}) {
  const [from, to] = dimension.range;
  const [fadeFrom, fadeTo] = HERO_ITEM_DIMENSIONS_FADE;
  const draw = useTransform(p, (value) => easeSmooth(seg(value, from, to)));
  const labelOpacity = useTransform(draw, [0.5, 0.85], [0, 1]);
  const opacity = useTransform(p, (value) => 1 - seg(value, fadeFrom, fadeTo));
  const [x1, y1, x2, y2] = dimension.line;

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className={cn(
        'pointer-events-none absolute inset-0',
        dimension.hideOnNarrow && 'max-[900px]:hidden',
      )}
    >
      <svg
        viewBox="0 0 200 100"
        fill="none"
        className="absolute inset-0 size-full"
      >
        <motion.path
          d={dimensionPath(dimension.line)}
          style={{ pathLength: draw }}
          className="stroke-accent-strong"
          strokeWidth={0.28}
          strokeLinecap="round"
        />
      </svg>
      <motion.span
        style={{
          opacity: labelOpacity,
          left: `${(x1 + x2) / 2}%`,
          top: `${(y1 + y2) / 2}%`,
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-control bg-white px-2 py-0.5 text-label font-semibold whitespace-nowrap text-accent-strong"
      >
        {dimension.label}
      </motion.span>
    </motion.div>
  );
}

/** Đường đo của các món ở cảnh 2: vẽ theo p, mờ đi cuối cảnh. */
export function HeroItemDimensions({ p }: { p: MotionValue<number> }) {
  return HERO_ITEM_DIMENSIONS.map((dimension) => (
    <ItemDimension key={dimension.layer} dimension={dimension} p={p} />
  ));
}
