'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { seg } from '@/components/home/hero/scroll-math';
import { HERO_DROP, type HeroLayer } from '@/constants/home-layers';

export const percent = (value: number) => `${value}%`;

interface MarkProps {
  layer: HeroLayer;
  p: MotionValue<number>;
}

/** Khung nét đứt báo chỗ đặt: hiện trước khi món rơi, tắt dần sau khi chạm sàn. */
export function HeroLayerPreview({ layer, p }: MarkProps) {
  const [left, top, width, height] = layer.box;
  const end = layer.start + HERO_DROP.span;
  const opacity = useTransform(
    p,
    (value) =>
      seg(value, layer.start - HERO_DROP.previewLead, layer.start) *
      (1 - seg(value, end, end + HERO_DROP.previewOut)),
  );

  return (
    // Nền trắng 13% là hiệu ứng ánh sáng của cảnh, không thuộc bảng token giao diện.
    <motion.div
      style={{
        opacity,
        left: percent(left),
        top: percent(top),
        width: percent(width),
        height: percent(height),
      }}
      className="absolute rounded-control border-[1.5px] border-dashed border-primary bg-white/[0.13]"
    />
  );
}

/** Vòng sóng dưới chân món khi chạm sàn: elip trắng phóng 0.7 lên 1.3 lần và mờ dần. */
export function HeroLayerRipple({ layer, p }: MarkProps) {
  const [left, top, width, height] = layer.box;
  const end = layer.start + HERO_DROP.span;
  const settle = useTransform(p, (value) =>
    seg(value, end, end + HERO_DROP.settle),
  );
  const scale = useTransform(settle, (value) => 0.7 + 0.6 * value);
  const opacity = useTransform(settle, (value) =>
    value > 0 ? 0.9 * (1 - value) : 0,
  );

  return (
    <motion.div
      style={{
        opacity,
        scale,
        left: percent(left),
        top: percent(top + height),
        width: percent(width),
        aspectRatio: '1 / 0.18',
      }}
      className="absolute -translate-y-1/2 rounded-[50%] border-[1.6px] border-white"
    />
  );
}
