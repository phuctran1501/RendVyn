'use client';

import { useMotionValue } from 'framer-motion';
import { useState } from 'react';
import { FloorPlan } from '@/components/home/hero/FloorPlan';
import {
  HERO_DESCRIPTION,
  HERO_TITLE,
  HeroActions,
} from '@/components/home/hero/HeroCopy';
import { HeroPalettePicker } from '@/components/home/hero/HeroPalettePicker';
import { HeroPriceTags } from '@/components/home/hero/HeroPriceTags';
import { HeroRuler } from '@/components/home/hero/HeroRuler';
import { HeroSceneCopy } from '@/components/home/hero/HeroSceneCopy';
import { HeroShopPanel } from '@/components/home/hero/HeroShopPanel';
import { HeroStaticRoom } from '@/components/home/hero/HeroStaticRoom';
import {
  HERO_COPY_BOX_CLASS,
  HERO_PLAN_BOX_CLASS,
  HERO_ROOM_BOX_CLASS,
} from '@/components/home/hero/layout-classes';
import {
  HERO_DEFAULT_PALETTE,
  type HeroPaletteId,
} from '@/constants/home-palette';
import { HERO_IMAGES, HERO_SCENES, heroFurnishedSrc } from '@/constants/home';
import { type HeroShopId } from '@/constants/home-plan';
import { cn } from '@/lib/utils';

const LAST_SCENE = HERO_SCENES.length - 1;
const PLAN_SCENE = 3;

/**
 * Bản giảm chuyển động: không cuộn, không chuyển động, không parallax. Mặc định hiện cảnh cuối (cảnh 6).
 * Bấm thước cảnh để đổi cảnh tĩnh. Tái dùng chữ, bảng chọn màu và bảng shop của bản động bằng cách
 * giữ p cố định ở mốc của cảnh đang xem (các khoảng hiện/ẩn theo p quyết định khối nào hiện).
 */
export function HeroStaticScenes() {
  const p = useMotionValue(HERO_SCENES[LAST_SCENE].p);
  const still = useMotionValue(0);
  const parallax = { x: still, y: still, rawX: still, rawY: still };
  const [scene, setScene] = useState(LAST_SCENE);
  const [palette, setPalette] = useState<HeroPaletteId>(HERO_DEFAULT_PALETTE);
  const [shop, setShop] = useState<HeroShopId | null>(null);

  const go = (target: number) => {
    setScene(HERO_SCENES.findIndex((item) => item.p === target));
    setShop(null);
    p.set(target);
  };
  const image =
    scene === 0
      ? HERO_IMAGES.empty
      : scene === 1
        ? HERO_IMAGES.furnishedStatic
        : heroFurnishedSrc(palette);

  return (
    <div className="absolute inset-0 motion-safe:hidden">
      <div
        role="img"
        data-hero-room
        aria-label="Phòng khách mẫu"
        className={cn(HERO_ROOM_BOX_CLASS, 'bg-page')}
      >
        {scene === PLAN_SCENE ? (
          <div className={HERO_PLAN_BOX_CLASS}>
            <FloorPlan active={shop} animated={false} />
          </div>
        ) : (
          <HeroStaticRoom src={image}>
            {scene === LAST_SCENE && <HeroPriceTags p={p} scale={1} />}
          </HeroStaticRoom>
        )}
      </div>
      <div className={HERO_COPY_BOX_CLASS}>
        {scene === 0 && (
          <div className="flex max-w-xl flex-col items-start gap-2 min-[901px]:gap-4 min-[901px]:rounded-card min-[901px]:bg-white/90 min-[901px]:p-6">
            <h1 className="text-[1.375rem] leading-[1.25] font-bold text-balance text-ink-strong min-[901px]:text-display">
              {HERO_TITLE}
            </h1>
            <p className="max-w-prose text-label text-ink min-[901px]:text-body">
              {HERO_DESCRIPTION}
            </p>
            <HeroActions />
          </div>
        )}
      </div>
      <HeroSceneCopy p={p} parallax={parallax} />
      <HeroPalettePicker
        p={p}
        parallax={parallax}
        palette={palette}
        onSelect={setPalette}
      />
      <HeroShopPanel
        p={p}
        parallax={parallax}
        active={shop}
        onPoint={setShop}
      />
      <HeroRuler p={p} onSelect={go} />
    </div>
  );
}
