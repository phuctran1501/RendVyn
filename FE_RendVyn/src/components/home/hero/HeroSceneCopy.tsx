'use client';

import { motion, type MotionValue } from 'framer-motion';
import { cn } from '@/lib/utils';
import { HeroTryButton } from '@/components/home/hero/HeroTryButton';
import { useSceneFade } from '@/components/home/hero/useSceneFade';
import { type HeroParallax } from '@/components/home/hero/useHeroParallax';
import {
  HERO_SCENE_COPY,
  type HeroSceneCopyItem,
} from '@/constants/home-scene-copy';

function SceneCopyItem({
  item,
  p,
  parallax,
}: {
  item: HeroSceneCopyItem;
  p: MotionValue<number>;
  parallax: HeroParallax;
}) {
  const style = useSceneFade(p, parallax, item.enter, item.exit, item.lift);

  return (
    <motion.div
      style={style}
      data-hero-copy={item.action ? 'try-room' : undefined}
      className={cn(
        'flex flex-col gap-2 [grid-area:1/1] min-[901px]:gap-3',
        // Bảng nổi bên phải rộng 22rem cách mép 2rem: chừa lề để chữ không chạm bảng.
        item.avoidPanel &&
          'min-[901px]:max-w-[max(18rem,calc(100vw-max(5.5rem,24vw)-28.5rem))]',
      )}
    >
      {/* Giữa headline và display không có token, nên 901-1439px dùng cỡ co theo chiều rộng để còn lề phải. */}
      <p
        data-hero-copy-text
        className="text-[1.375rem] whitespace-pre-line leading-[1.25] font-bold text-balance text-ink-strong min-[901px]:text-[clamp(2rem,3.6vw,3rem)] min-[901px]:leading-[1.2] min-[1440px]:text-display"
      >
        {item.title}
      </p>
      {item.action && (
        <div className="pointer-events-auto pt-2">
          <HeroTryButton className="min-h-12 min-[901px]:min-h-14 min-[901px]:px-8 min-[901px]:text-title" />
        </div>
      )}
      {item.subtitle && (
        <p className="text-body font-medium text-ink-strong min-[901px]:w-fit min-[901px]:rounded-control min-[901px]:bg-white/70 min-[901px]:px-3 min-[901px]:py-1 min-[901px]:text-title min-[901px]:backdrop-blur-sm">
          {item.subtitle}
        </p>
      )}
    </motion.div>
  );
}

/**
 * Chữ các cảnh sau cảnh 1, hiện và tắt theo khoảng p. Desktop nằm cao hơn chữ cảnh 1;
 * màn hẹp thì nằm đúng chỗ chữ cảnh 1 (chữ cảnh 1 đã ẩn hẳn khi chữ này hiện).
 */
export function HeroSceneCopy({
  p,
  parallax,
}: {
  p: MotionValue<number>;
  parallax: HeroParallax;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[56%] bottom-0 z-20 grid content-start p-3 min-[901px]:inset-x-auto min-[901px]:top-[max(7%,84px)] min-[901px]:bottom-auto min-[901px]:left-[max(5.5rem,24%)] min-[901px]:w-[calc(100%-max(5.5rem,24%)-4rem)] min-[901px]:p-0">
      {HERO_SCENE_COPY.filter((item) => !item.placement).map((item) => (
        <SceneCopyItem key={item.id} item={item} p={p} parallax={parallax} />
      ))}
    </div>
  );
}
