'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import Image from 'next/image';
import { HeroPaletteOverlay } from '@/components/home/hero/HeroPaletteOverlay';
import { HERO_FLIP } from '@/constants/home-plan';
import { HeroPriceTags } from '@/components/home/hero/HeroPriceTags';
import { HeroRays } from '@/components/home/hero/HeroRays';
import { cameraZoom, flipProgress } from '@/components/home/hero/camera';
import { HeroDust } from '@/components/home/hero/HeroDust';
import { HeroItemDimensions } from '@/components/home/hero/HeroItemDimensions';
import { HeroLayer } from '@/components/home/hero/HeroLayer';
import { seg } from '@/components/home/hero/scroll-math';
import { type HeroParallax } from '@/components/home/hero/useHeroParallax';
import { useSunReveal } from '@/components/home/hero/useSunReveal';
import { HERO_IMAGES, HERO_CAMERA, HERO_PARALLAX } from '@/constants/home';
import { HERO_LAYERS } from '@/constants/home-layers';
import { type HeroPaletteId } from '@/constants/home-palette';

interface HeroRoomStageProps {
  p: MotionValue<number>;
  parallax: HeroParallax;
  /** Cảnh 1 chỉ chạy khi true (ảnh tối đã tải hoặc hết thời gian chờ). */
  started: boolean;
  palette: HeroPaletteId;
  onDarkLoad: () => void;
}

/**
 * Khung phòng 2:1 phủ kín khung chứa kiểu cover. Mọi lớp đặt theo % của khung này.
 * Cảnh 1: ảnh phòng trống, lớp tối bị nắng quét mở ra, tia nắng, camera zoom theo cuộn.
 */
export function HeroRoomStage({
  p,
  parallax,
  started,
  palette,
  onDarkLoad,
}: HeroRoomStageProps) {
  const { sunDone, mask, raysOpacity } = useSunReveal(started, p);

  const scale = useTransform(
    p,
    (value) => HERO_PARALLAX.roomScale * cameraZoom(value),
  );
  const u = useTransform(p, flipProgress);
  const flipStyle = {
    transformPerspective: HERO_FLIP.perspective,
    originX: HERO_FLIP.origin.x,
    originY: HERO_FLIP.origin.y,
    y: useTransform(u, (v) => `${v * HERO_FLIP.translateY}%`),
    rotateX: useTransform(u, (v) => v * HERO_FLIP.rotateX),
    scale: useTransform(u, (v) => 1 - v * HERO_FLIP.shrink),
    opacity: useTransform(u, (v) => 1 - seg(v, ...HERO_FLIP.roomFade)),
    // Blur tắt ở màn hẹp cho nhẹ máy.
    filter: useTransform(u, (v) =>
      v < 0.001 || window.innerWidth <= 900
        ? 'none'
        : `blur(${v * HERO_FLIP.blur}px)`,
    ),
  };
  const rotateY = useTransform(parallax.x, (v) => v * HERO_PARALLAX.rotateY);
  const rotateX = useTransform(parallax.y, (v) => -v * HERO_PARALLAX.rotateX);
  return (
    <div
      style={{ perspective: HERO_PARALLAX.perspective }}
      className="absolute top-1/2 left-1/2 aspect-[2/1] w-[max(100cqw,200cqh)] -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        style={{ scale, rotateY, rotateX }}
        className="absolute inset-0"
      >
        <motion.div style={flipStyle} className="absolute inset-0">
          <div className="absolute inset-0">
            <Image
              src={HERO_IMAGES.empty}
              alt=""
              fill
              sizes="100vw"
              quality={75}
              loading="eager"
              className="object-cover"
            />
            {!sunDone && (
              <motion.div
                style={{ maskImage: mask, WebkitMaskImage: mask }}
                className="absolute inset-0"
              >
                <Image
                  src={HERO_IMAGES.emptyDark}
                  alt=""
                  fill
                  sizes="100vw"
                  quality={75}
                  loading="eager"
                  fetchPriority="high"
                  onLoad={onDarkLoad}
                  className="object-cover"
                />
              </motion.div>
            )}
            <HeroRays opacity={raysOpacity} />
          </div>
          {HERO_LAYERS.map((layer, index) => (
            <HeroLayer key={layer.name} layer={layer} index={index} p={p} />
          ))}
          <HeroPaletteOverlay p={p} palette={palette} />
          <HeroItemDimensions p={p} />
          <HeroDust p={p} />
          <HeroPriceTags
            p={p}
            scale={HERO_PARALLAX.roomScale * HERO_CAMERA.settleZoom}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
