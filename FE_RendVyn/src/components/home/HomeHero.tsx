'use client';

import { useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { HeroCopy } from '@/components/home/hero/HeroCopy';
import { HeroSceneCopy } from '@/components/home/hero/HeroSceneCopy';
import { HeroScrollHint } from '@/components/home/hero/HeroScrollHint';
import { FloorPlanScene } from '@/components/home/hero/FloorPlanScene';
import { HeroPalettePicker } from '@/components/home/hero/HeroPalettePicker';
import { HeroRoomStage } from '@/components/home/hero/HeroRoomStage';
import { HeroRuler } from '@/components/home/hero/HeroRuler';
import { HeroShopPanel } from '@/components/home/hero/HeroShopPanel';
import { HeroSkipButton } from '@/components/home/hero/HeroSkipButton';
import { HeroStaticScenes } from '@/components/home/hero/HeroStaticScenes';
import { useHeroPalette } from '@/components/home/hero/useHeroPalette';
import { useHeroParallax } from '@/components/home/hero/useHeroParallax';
import { useHeroProgress } from '@/components/home/hero/useHeroProgress';
import { useShopSelection } from '@/components/home/hero/useShopSelection';
import { useIntroStart } from '@/components/home/hero/useIntroStart';
import {
  HERO_COPY_BOX_CLASS,
  HERO_ROOM_BOX_CLASS,
} from '@/components/home/hero/layout-classes';
import { HERO_FRAME_CLASS } from '@/constants/home';
import { cn } from '@/lib/utils';

/**
 * Đoạn mở đầu trang chủ: section cao, khung sticky dưới header, tiến độ p dựng từng cảnh.
 * Gồm 6 cảnh. Bản động và bản tĩnh đều có trong HTML, CSS chọn bản theo giảm chuyển động
 * (tránh lệch hydration); hook useReducedMotion chỉ dùng để tắt vòng lặp khung hình.
 */
export function HomeHero() {
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { p, scrollToP } = useHeroProgress(sectionRef, frameRef, !reduced);
  const parallax = useHeroParallax(p, !reduced);
  const { started, onImageLoad } = useIntroStart();
  const { palette, select } = useHeroPalette(p);
  const { active, point } = useShopSelection(p);

  return (
    <section
      ref={sectionRef}
      aria-label="Giới thiệu RENDVYN"
      className="h-auto border-b border-line bg-surface motion-safe:h-[760vh] motion-safe:max-[900px]:h-[560vh]"
    >
      <div
        ref={frameRef}
        className={cn(
          HERO_FRAME_CLASS,
          'overflow-clip',
          // Bố cục cột mặt bằng và cột shop của cảnh 5 (FloorPlanScene, HeroShopPanel dùng chung).
          '[--hero-gap:clamp(2rem,4vw,5rem)] [--hero-panel:clamp(22rem,36vw,38rem)]',
        )}
      >
        <div
          role="img"
          data-hero-room
          aria-label="Phòng khách trống đón nắng sớm. Cuộn xuống để xem đồ nội thất vào chỗ"
          className={cn(
            HERO_ROOM_BOX_CLASS,
            'motion-reduce:hidden',
            // Nền tối chỉ để khỏi nháy trắng trước khi ảnh tối tải xong; về sau là nền sáng để cảnh 4 ngả phòng không lộ mảng tối.
            started ? 'bg-page' : 'bg-primary-950',
          )}
        >
          <div>
            <HeroRoomStage
              p={p}
              parallax={parallax}
              started={started}
              palette={palette}
              onDarkLoad={onImageLoad}
            />
            <FloorPlanScene p={p} parallax={parallax} active={active} />
          </div>
        </div>
        <div className={cn(HERO_COPY_BOX_CLASS, 'motion-reduce:hidden')}>
          <HeroCopy p={p} parallax={parallax} started={started} />
        </div>
        <div className="motion-reduce:hidden">
          <HeroSceneCopy p={p} parallax={parallax} />
          <HeroPalettePicker
            p={p}
            parallax={parallax}
            palette={palette}
            onSelect={select}
          />
          <HeroShopPanel
            p={p}
            parallax={parallax}
            active={active}
            onPoint={point}
          />
          <HeroScrollHint p={p} started={started} />
        </div>
        <HeroStaticScenes />
        <div className="motion-reduce:hidden">
          <HeroRuler p={p} onSelect={scrollToP} />
        </div>
        <div className="motion-reduce:hidden">
          <HeroSkipButton p={p} />
        </div>
      </div>
    </section>
  );
}
