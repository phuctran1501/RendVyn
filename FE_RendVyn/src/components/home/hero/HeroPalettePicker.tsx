'use client';

import { motion, type MotionValue } from 'framer-motion';
import { useRef, type KeyboardEvent } from 'react';
import { type HeroParallax } from '@/components/home/hero/useHeroParallax';
import { useSceneFade } from '@/components/home/hero/useSceneFade';
import {
  HERO_PALETTES,
  HERO_PALETTE_SCENE,
  type HeroPaletteId,
} from '@/constants/home-palette';
import { cn } from '@/lib/utils';

interface HeroPalettePickerProps {
  p: MotionValue<number>;
  parallax: HeroParallax;
  palette: HeroPaletteId;
  onSelect: (palette: HeroPaletteId) => void;
}

/**
 * Bảng chọn bảng màu của cảnh 3. Desktop: bảng nổi kính mờ góc trên phải. Màn hẹp: hàng nút gọn
 * trong vùng chữ nền đặc. Không xoay theo phòng, hiện và tắt cùng chữ cảnh 3.
 */
export function HeroPalettePicker({
  p,
  parallax,
  palette,
  onSelect,
}: HeroPalettePickerProps) {
  const { enter, exit, lift } = HERO_PALETTE_SCENE;
  const style = useSceneFade(p, parallax, enter, exit, lift);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (event: KeyboardEvent, index: number) => {
    const step = ['ArrowRight', 'ArrowDown'].includes(event.key)
      ? 1
      : ['ArrowLeft', 'ArrowUp'].includes(event.key)
        ? -1
        : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + HERO_PALETTES.length) % HERO_PALETTES.length;
    onSelect(HERO_PALETTES[next].id);
    buttons.current[next]?.focus();
  };

  return (
    <motion.div
      style={style}
      className="absolute right-3 bottom-3 left-3 z-30 min-[901px]:top-[max(8%,84px)] min-[901px]:right-8 min-[901px]:bottom-auto min-[901px]:left-auto min-[901px]:w-[clamp(19rem,30vw,24rem)]"
    >
      <div
        role="radiogroup"
        aria-label="Bảng màu"
        className="flex gap-2 min-[901px]:flex-col min-[901px]:gap-1 min-[901px]:rounded-card min-[901px]:bg-white/85 min-[901px]:p-5 min-[901px]:shadow-card min-[901px]:backdrop-blur-[22px]"
      >
        {HERO_PALETTES.map((item, index) => {
          const checked = item.id === palette;
          return (
            <button
              key={item.id}
              ref={(node) => {
                buttons.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => onSelect(item.id)}
              onKeyDown={(event) => move(event, index)}
              className={cn(
                'flex min-h-11 flex-1 cursor-pointer items-center gap-2 rounded-control border px-2 py-1 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none min-[901px]:min-h-[4.75rem] min-[901px]:flex-none min-[901px]:gap-4 min-[901px]:px-4 min-[901px]:py-2',
                checked
                  ? 'border-primary bg-primary-100'
                  : 'border-line bg-white hover:bg-surface min-[901px]:border-transparent min-[901px]:bg-transparent',
              )}
            >
              <span aria-hidden className="flex shrink-0">
                {item.swatches.map((color, dot) => (
                  <span
                    key={color}
                    // Màu mẫu vật liệu thật (vải, gỗ), không phải màu giao diện.
                    style={{ backgroundColor: color }}
                    className={cn(
                      'size-4 rounded-full border-2 border-white min-[901px]:size-[2.125rem]',
                      dot > 0 && '-ml-1.5 min-[901px]:-ml-2.5',
                    )}
                  />
                ))}
              </span>
              <span className="flex min-w-0 flex-col">
                <span
                  className={cn(
                    'text-label font-semibold min-[901px]:text-title',
                    checked ? 'text-primary' : 'text-ink-strong',
                  )}
                >
                  {item.name}
                </span>
                <span className="text-body text-muted max-[900px]:hidden">
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
