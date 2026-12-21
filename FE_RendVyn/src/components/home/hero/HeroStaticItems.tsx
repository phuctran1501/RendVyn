'use client';

import { motion, type MotionValue } from 'framer-motion';
import { HERO_LAYERS } from '@/constants/home-layers';
import { heroLayerSrc, type HeroPaletteId } from '@/constants/home-palette';

interface HeroStaticItemsProps {
  palette: HeroPaletteId;
  visible: boolean;
  zIndex: number;
  clipPath?: MotionValue<string>;
}

/**
 * Bộ lớp món ở trạng thái cuối (đã rơi xong) của một bảng màu, xếp đúng thứ tự thảm dưới cùng.
 * Dùng thẻ img thường vì ảnh được tải sẵn bằng cùng đường dẫn nên hiện ngay, không nháy.
 */
export function HeroStaticItems({
  palette,
  visible,
  zIndex,
  clipPath,
}: HeroStaticItemsProps) {
  return (
    <motion.div
      style={{ zIndex, clipPath, visibility: visible ? 'visible' : 'hidden' }}
      className="absolute inset-0"
    >
      {HERO_LAYERS.map((layer) => {
        const [left, top, width, height] = layer.box;
        return (
          // eslint-disable-next-line @next/next/no-img-element -- cần cùng URL với ảnh tải sẵn
          <img
            key={layer.name}
            src={heroLayerSrc(palette, layer.name).src}
            alt=""
            loading="eager"
            decoding="async"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${width}%`,
              height: `${height}%`,
            }}
            className="absolute object-contain"
          />
        );
      })}
    </motion.div>
  );
}
