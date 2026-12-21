'use client';

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useEffect, useState } from 'react';
import { HeroStaticItems } from '@/components/home/hero/HeroStaticItems';
import { preloadPalette } from '@/components/home/hero/palette-loader';
import { seg } from '@/components/home/hero/scroll-math';
import {
  HERO_DEFAULT_PALETTE,
  HERO_PALETTES,
  HERO_PALETTE_SCENE,
  type HeroPaletteId,
} from '@/constants/home-palette';

interface HeroPaletteOverlayProps {
  p: MotionValue<number>;
  palette: HeroPaletteId;
}

/**
 * Bộ phủ màu của cảnh 3: bộ lớp mới đặt chồng lên bộ đang hiển thị, mở bằng clip-path tròn kèm vòng sáng.
 * Chạy theo thời gian. Đổi liên tiếp thì bỏ lượt dở và bắt đầu lại từ bộ đang hiển thị.
 */
export function HeroPaletteOverlay({ p, palette }: HeroPaletteOverlayProps) {
  const [shown, setShown] = useState<HeroPaletteId>(HERO_DEFAULT_PALETTE);
  const [ready, setReady] = useState(false);
  const reveal = useMotionValue(0);
  const incoming = palette === shown ? null : palette;
  const { origin, clipRadius, ringSize, duration, ease } = HERO_PALETTE_SCENE;

  useMotionValueEvent(p, 'change', (value) => {
    if (value > HERO_PALETTE_SCENE.preloadAt) setReady(true);
  });

  useEffect(() => {
    if (ready) HERO_PALETTES.forEach((item) => void preloadPalette(item.id));
  }, [ready]);

  useEffect(() => {
    if (!incoming) return;
    let cancelled = false;
    let controls: ReturnType<typeof animate> | undefined;
    // Ảnh bảng mới chưa tải xong thì chờ rồi mới chạy hiệu ứng.
    void preloadPalette(incoming).then(() => {
      if (cancelled) return;
      controls = animate(reveal, 1, {
        duration,
        ease,
        onComplete: () => {
          setShown(incoming);
          reveal.set(0);
        },
      });
    });
    return () => {
      cancelled = true;
      controls?.stop();
      reveal.set(0);
    };
  }, [incoming, reveal, duration, ease]);

  const opacity = useTransform(p, (value) =>
    seg(value, ...HERO_PALETTE_SCENE.overlayIn),
  );
  const clipPath = useTransform(
    reveal,
    (value) => `circle(${value * clipRadius}% at ${origin.x}% ${origin.y}%)`,
  );
  const ringScale = useTransform(reveal, (value) => value);
  const ringOpacity = useTransform(reveal, (value) =>
    value > 0 ? 1 - value : 0,
  );

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 isolate"
    >
      {ready &&
        HERO_PALETTES.map((item) => {
          const isIncoming = item.id === incoming;
          return (
            <HeroStaticItems
              key={item.id}
              palette={item.id}
              visible={item.id === shown || isIncoming}
              zIndex={isIncoming ? 2 : 1}
              clipPath={isIncoming ? clipPath : undefined}
            />
          );
        })}
      {incoming && (
        // Vòng sáng trắng và quầng 60px là hiệu ứng ánh sáng của cảnh, không thuộc bảng token.
        <motion.div
          style={{
            left: `${origin.x}%`,
            top: `${origin.y}%`,
            width: `${ringSize}%`,
            scale: ringScale,
            opacity: ringOpacity,
            boxShadow: '0 0 60px 8px white, inset 0 0 60px 8px white',
          }}
          className="absolute z-[3] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
        />
      )}
    </motion.div>
  );
}
