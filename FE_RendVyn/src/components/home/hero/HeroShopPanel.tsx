'use client';

import { motion, type MotionValue } from 'framer-motion';
import { type HeroParallax } from '@/components/home/hero/useHeroParallax';
import { useSceneFade } from '@/components/home/hero/useSceneFade';
import { HERO_SCENE_COPY } from '@/constants/home-scene-copy';
import {
  HERO_PLAN_PANEL,
  HERO_SHOPS,
  HERO_SHOPS_TOTAL,
  type HeroShopId,
} from '@/constants/home-plan';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/utils/format';

interface HeroShopPanelProps {
  p: MotionValue<number>;
  parallax: HeroParallax;
  active: HeroShopId | null;
  onPoint: (shop: HeroShopId | null) => void;
}

const copy = HERO_SCENE_COPY.find((item) => item.placement === 'panel');

/**
 * Cảnh 5: chữ và danh sách shop. Desktop nằm bên phải mặt bằng trên bề mặt đặc; màn hẹp thì thay vùng chữ
 * nền đặc phía dưới. Rê chuột hoặc focus vào dòng thì chọn shop đó ngay.
 */
export function HeroShopPanel({
  p,
  parallax,
  active,
  onPoint,
}: HeroShopPanelProps) {
  const { enter, exit, lift } = HERO_PLAN_PANEL;
  const style = useSceneFade(p, parallax, enter, exit, lift);

  return (
    <motion.div
      style={style}
      className="absolute inset-x-0 top-[56%] bottom-0 z-30 overflow-y-auto bg-surface p-2 min-[901px]:inset-x-auto min-[901px]:top-[88px] min-[901px]:right-[calc((100%-min(100%,1500px))/2+2rem)] min-[901px]:bottom-4 min-[901px]:flex min-[901px]:w-(--hero-panel) min-[901px]:flex-col min-[901px]:overflow-visible min-[901px]:bg-transparent min-[901px]:p-0"
    >
      <div className="min-[901px]:my-auto">
        {copy && (
          <div className="mb-1 flex flex-col gap-1 min-[901px]:mb-6 min-[901px]:gap-3">
            <p className="text-title leading-tight font-bold text-balance text-ink-strong min-[901px]:text-[clamp(1.75rem,2.6vw,2.75rem)] min-[901px]:leading-tight">
              {copy.title}
            </p>
            <p className="text-body text-ink max-[900px]:hidden">
              {copy.subtitle}
            </p>
          </div>
        )}
        <ul>
          {HERO_SHOPS.map((shop) => (
            <li key={shop.id} className="border-b border-line">
              <button
                type="button"
                aria-pressed={active === shop.id}
                onPointerEnter={() => onPoint(shop.id)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(shop.id)}
                onBlur={() => onPoint(null)}
                className={cn(
                  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-control px-2 py-1 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none min-[901px]:min-h-[5.25rem] min-[901px]:gap-4 min-[901px]:px-3 min-[901px]:py-3',
                  active === shop.id ? 'bg-surface' : 'bg-transparent',
                )}
              >
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-label font-semibold text-white min-[901px]:size-10"
                >
                  {shop.id}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-body font-semibold text-ink-strong min-[901px]:text-title">
                    {shop.name}
                  </span>
                  <span className="truncate text-label text-muted">
                    {shop.items} · {shop.delivery}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  <span className="text-body font-semibold text-ink-strong">
                    {formatVnd(shop.fee)}
                  </span>
                  <span className="text-label text-muted max-[900px]:hidden">
                    phí giao
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between gap-3 px-2 pt-2 min-[901px]:px-3 min-[901px]:pt-5">
          <span className="text-label text-ink min-[901px]:text-body">
            Cả phòng, gồm phí giao
          </span>
          <span className="text-title font-bold text-ink-strong min-[901px]:text-headline">
            {formatVnd(HERO_SHOPS_TOTAL)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
