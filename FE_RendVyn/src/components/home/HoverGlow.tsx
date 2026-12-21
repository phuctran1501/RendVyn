'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

const GROW_MS = 450;
const FADE_MS = 200;
// Đường kính vòng sáng so với cạnh dài của nút, đủ phủ hết nút từ bất kỳ điểm vào nào.
const SIZE_RATIO = 2.2;
// Hiệu ứng ánh sáng: trắng mờ 35% ở tâm về trong suốt ở mép, không phải màu giao diện nên không dùng token.
const GLOW_BACKGROUND =
  'radial-gradient(closest-side, color-mix(in srgb, white 35%, transparent), transparent)';

/**
 * Vòng sáng nở từ điểm con trỏ vào nút. Đặt làm con đầu tiên của phần tử cha (cần relative và overflow-hidden),
 * nội dung nút phải có relative để nằm trên vòng sáng. Chỉ phản ứng với chuột, tắt khi giảm chuyển động.
 */
export function HoverGlow() {
  const layerRef = useRef<HTMLSpanElement>(null);
  const circleRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const layer = layerRef.current;
    const circle = circleRef.current;
    const host = layer?.parentElement;
    if (!layer || !circle || !host || reduced) return;

    const enter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * SIZE_RATIO;
      circle.getAnimations().forEach((animation) => animation.cancel());
      Object.assign(circle.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${event.clientX - rect.left - size / 2}px`,
        top: `${event.clientY - rect.top - size / 2}px`,
      });
      circle.animate(
        [
          { transform: 'scale(0)', opacity: 1 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        {
          duration: GROW_MS,
          easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)',
          fill: 'forwards',
        },
      );
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const current = getComputedStyle(circle);
      circle.getAnimations().forEach((animation) => animation.cancel());
      Object.assign(circle.style, { transform: current.transform });
      circle.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: FADE_MS,
        fill: 'forwards',
      });
    };

    host.addEventListener('pointerenter', enter);
    host.addEventListener('pointerleave', leave);
    return () => {
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointerleave', leave);
    };
  }, [reduced]);

  return (
    <span
      ref={layerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <span
        ref={circleRef}
        style={{ background: GLOW_BACKGROUND }}
        className="absolute rounded-full opacity-0"
      />
    </span>
  );
}
