'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import Image from 'next/image';
import {
  HeroLayerPreview,
  HeroLayerRipple,
  percent,
} from '@/components/home/hero/HeroLayerMarks';
import { easeBack, easeSmooth, seg } from '@/components/home/hero/scroll-math';
import { HERO_DROP } from '@/constants/home-layers';
import {
  HERO_PALETTE_SCENE,
  HERO_DEFAULT_PALETTE,
  heroLayerSrc,
} from '@/constants/home-palette';
import { type HeroLayer as HeroLayerData } from '@/constants/home-layers';
import { SHADOW_IMAGES } from '@/constants/home-images';

interface HeroLayerProps {
  layer: HeroLayerData;
  /** Số thứ tự trong mảng, dùng để xen kẽ chiều nghiêng. */
  index: number;
  p: MotionValue<number>;
}

/**
 * Một món đồ của cảnh 2: khung nét đứt báo chỗ, bóng tiếp đất, món rơi xuống rồi ép nhẹ, vòng sóng.
 * Thảm (không có bóng) không rơi mà trải ra.
 */
export function HeroLayer({ layer, index, p }: HeroLayerProps) {
  const { start, box, shadow, name } = layer;
  const [left, top, width, height] = box;
  const isRug = !shadow;
  const end = start + HERO_DROP.span;
  const tilt = (index % 2 === 0 ? 1 : -1) * HERO_DROP.tilt;
  const place = {
    left: percent(left),
    top: percent(top),
    width: percent(width),
    height: percent(height),
  };

  const t = useTransform(p, (value) => seg(value, start, end));
  const settle = useTransform(p, (value) =>
    seg(value, end, end + HERO_DROP.settle),
  );

  // Sau cảnh 2 bộ phủ (HeroStaticItems) thay thế bộ món này, tránh viền lệch subpixel giữa hai bộ.
  const opacity = useTransform(
    [t, p],
    ([drop, scroll]: number[]) =>
      seg(drop, 0, 0.2) * (1 - seg(scroll, ...HERO_PALETTE_SCENE.baseHide)),
  );
  const fallY = useTransform(t, (value) =>
    percent(-((top + 0.9 * height) / height) * 100 * (1 - easeBack(value))),
  );
  const rotate = useTransform(
    t,
    (value) => tilt * (1 - easeSmooth(seg(value, 0, 0.5))),
  );
  const squashX = useTransform(
    settle,
    (value) => 1 + 0.045 * Math.sin(Math.PI * value),
  );
  const squashY = useTransform(
    settle,
    (value) => 1 - 0.07 * Math.sin(Math.PI * value),
  );
  const rugRotateX = useTransform(t, (value) => -70 * (1 - easeSmooth(value)));
  const rugScaleX = useTransform(t, (value) => 0.5 + 0.5 * easeSmooth(value));
  const shadowGrow = useTransform(t, (value) => easeSmooth(value));
  const shadowScale = useTransform(shadowGrow, (value) => 0.4 + 0.6 * value);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <HeroLayerPreview layer={layer} p={p} />
      {shadow && (
        <motion.div
          style={{
            opacity: shadowGrow,
            scale: shadowScale,
            left: percent(shadow.left),
            top: percent(shadow.top),
            width: percent(shadow.width),
            aspectRatio: `${shadow.size[0]} / ${shadow.size[1]}`,
          }}
          className="absolute"
        >
          <Image
            src={SHADOW_IMAGES[name]}
            alt=""
            fill
            sizes={`${Math.ceil(shadow.width)}vw`}
            loading="eager"
            className="object-contain"
          />
        </motion.div>
      )}
      <motion.div
        style={{
          ...place,
          ...(isRug
            ? {
                opacity,
                transformPerspective: 800,
                rotateX: rugRotateX,
                scaleX: rugScaleX,
              }
            : { opacity, y: fallY, rotate, scaleX: squashX, scaleY: squashY }),
        }}
        className="absolute origin-bottom"
      >
        <Image
          src={heroLayerSrc(HERO_DEFAULT_PALETTE, name)}
          alt=""
          fill
          sizes={`${Math.ceil(width)}vw`}
          loading="eager"
          className="object-contain"
        />
      </motion.div>
      {!isRug && <HeroLayerRipple layer={layer} p={p} />}
    </div>
  );
}
