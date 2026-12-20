'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import {
  HERO_DIMENSIONS,
  HERO_STAGE,
  type HeroDimension,
} from '@/constants/home';

function DimensionLine({
  dimension,
  progress,
}: {
  dimension: HeroDimension;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(
    progress,
    dimension.fade.input,
    dimension.fade.output,
  );
  const [x, y] = dimension.labelAt;

  return (
    <motion.div style={{ opacity }} className="absolute inset-0">
      {/* Nét không co theo ảnh, nhãn là HTML để cỡ chữ luôn đọc được. */}
      <svg
        viewBox={`0 0 ${HERO_STAGE.width} ${HERO_STAGE.height}`}
        preserveAspectRatio="none"
        aria-hidden
        fill="none"
        className="size-full"
      >
        <path
          d={dimension.path}
          className="stroke-accent-strong"
          strokeWidth={1.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-control bg-white px-2 py-0.5 text-label font-semibold whitespace-nowrap text-accent-strong"
        style={{
          left: `${(x / HERO_STAGE.width) * 100}%`,
          top: `${(y / HERO_STAGE.height) * 100}%`,
        }}
      >
        {dimension.label}
      </span>
    </motion.div>
  );
}

export function HeroRoomDimensions({
  progress,
}: {
  progress: MotionValue<number>;
}) {
  return HERO_DIMENSIONS.map((dimension) => (
    <DimensionLine
      key={dimension.id}
      dimension={dimension}
      progress={progress}
    />
  ));
}
