'use client';

import { motion } from 'framer-motion';
import { HOME_RULER_EASE, HOME_RULER_FX } from '@/constants/home-product';

interface ProductRulersProps {
  widthCm: number;
  heightCm: number;
  /** Đang vẽ ra hay thu lại. */
  shown: boolean;
  /** Giảm chuyển động: luôn hiện sẵn, không vẽ. */
  still: boolean;
}

// Hệ toạ độ 100 x 92 khớp tỉ lệ 1 : 0.92 của khung ảnh nên nét không bị méo.
const H_RULER = 'M14 82H86M14 80.75V83.25M86 80.75V83.25';
const V_RULER = 'M91 12V74M89.75 12H92.25M89.75 74H92.25';

function Ruler({
  d,
  shown,
  still,
  delay,
}: {
  d: string;
  shown: boolean;
  still: boolean;
  delay: number;
}) {
  const target = shown || still ? 1 : 0;
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={0.35}
      strokeLinecap="butt"
      initial={still ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: target, opacity: target }}
      transition={
        still
          ? { duration: 0 }
          : shown
            ? {
                duration: HOME_RULER_FX.drawSeconds,
                ease: HOME_RULER_EASE,
                delay,
              }
            : {
                duration: HOME_RULER_FX.retractSeconds,
                ease: 'easeOut',
                // Ẩn hẳn nét khi đã thu hết để không sót chấm ở đầu vạch.
                opacity: { delay: HOME_RULER_FX.retractSeconds, duration: 0 },
              }
      }
    />
  );
}

function Label({
  text,
  shown,
  still,
  delay,
  className,
}: {
  text: string;
  shown: boolean;
  still: boolean;
  delay: number;
  className: string;
}) {
  return (
    <motion.span
      aria-hidden
      className={`absolute text-label text-ink-strong ${className}`}
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: shown || still ? 1 : 0 }}
      transition={{
        duration: still ? 0 : 0.2,
        delay: shown && !still ? HOME_RULER_FX.labelDelay + delay : 0,
      }}
    >
      {text}
    </motion.span>
  );
}

/** Hai thước đo chiều rộng và chiều cao phủ lên vùng ảnh sản phẩm. */
export function ProductRulers({
  widthCm,
  heightCm,
  shown,
  still,
}: ProductRulersProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-muted"
    >
      <svg viewBox="0 0 100 92" className="size-full">
        <Ruler d={H_RULER} shown={shown} still={still} delay={0} />
        <Ruler
          d={V_RULER}
          shown={shown}
          still={still}
          delay={HOME_RULER_FX.verticalDelay}
        />
      </svg>
      <Label
        text={`${widthCm} cm`}
        shown={shown}
        still={still}
        delay={0}
        className="bottom-[11%] left-1/2 -translate-x-1/2"
      />
      <Label
        text={`${heightCm} cm`}
        shown={shown}
        still={still}
        delay={HOME_RULER_FX.verticalDelay}
        className="top-[0.5%] right-[2%]"
      />
    </div>
  );
}
