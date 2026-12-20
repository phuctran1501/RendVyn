'use client';

import {
  easeOut,
  motion,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion';
import { getImageProps } from 'next/image';
import { HeroRoomDimensions } from '@/components/home/HeroRoomDimensions';
import {
  HERO_ITEMS,
  HERO_ROOM_IMAGES,
  HERO_SCROLL,
  HERO_STAGE,
  HERO_STAGE_FIT_CLASS,
  type HeroItem,
} from '@/constants/home';
import { SCENE_RANGE } from '@/constants/motion';
import { cn } from '@/lib/utils';

const STAGE_WIDTH_CSS = 'max(100vw, 200vh)';
const DESKTOP_ONLY = 'hidden motion-safe:lg:block';
const DESKTOP_MEDIA =
  '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';
// Ảnh dự phòng 1x1 trong suốt: display:none không đủ để Chrome bỏ qua ảnh lazy, nên chỉ <source> desktop mới trỏ tới ảnh thật.
const BLANK_IMAGE =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

function DesktopImage({
  src,
  width,
  height,
  sizes,
  className,
}: {
  src: string;
  width: number;
  height: number;
  sizes: string;
  className: string;
}) {
  const { props } = getImageProps({ src, alt: '', width, height, sizes });

  return (
    <picture>
      <source media={DESKTOP_MEDIA} srcSet={props.srcSet} sizes={sizes} />
      <img
        src={BLANK_IMAGE}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        className={className}
      />
    </picture>
  );
}

function SceneItem({
  item,
  progress,
}: {
  item: HeroItem;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, item.range, [0, 1], {
    ease: easeOut,
  });
  const y = useTransform(progress, item.range, [HERO_SCROLL.itemOffset, '0%'], {
    ease: easeOut,
  });
  const [left, top, width, height] = item.box;

  return (
    <motion.div
      aria-hidden
      className="absolute"
      style={{
        opacity,
        y,
        left: `${(left / HERO_STAGE.width) * 100}%`,
        top: `${(top / HERO_STAGE.height) * 100}%`,
        width: `${(width / HERO_STAGE.width) * 100}%`,
        height: `${(height / HERO_STAGE.height) * 100}%`,
      }}
    >
      <DesktopImage
        src={item.src}
        width={item.size[0]}
        height={item.size[1]}
        sizes={`calc(${STAGE_WIDTH_CSS} * ${(width / HERO_STAGE.width).toFixed(2)})`}
        className="size-full object-contain"
      />
    </motion.div>
  );
}

/**
 * Cảnh phòng: nền là ảnh phòng đủ đồ (điện thoại, giảm chuyển động) hoặc phòng trống (desktop).
 * Desktop thì đồ vào chỗ theo tiến độ cuộn rồi ảnh đủ đồ phủ lên để che vết ghép.
 */
export function HeroRoomScene({ progress }: { progress: MotionValue<number> }) {
  const scale = useTransform(progress, SCENE_RANGE.progress, SCENE_RANGE.scale);
  const furnishedOpacity = useTransform(
    progress,
    HERO_SCROLL.furnishedFade,
    [0, 1],
  );

  const common = {
    alt: '',
    width: HERO_ROOM_IMAGES.width,
    height: HERO_ROOM_IMAGES.height,
    sizes: STAGE_WIDTH_CSS,
    fetchPriority: 'high' as const,
    loading: 'eager' as const,
  };
  const empty = getImageProps({ ...common, src: HERO_ROOM_IMAGES.empty });
  const furnished = getImageProps({
    ...common,
    sizes: '100vw',
    src: HERO_ROOM_IMAGES.furnished,
  });

  return (
    <div className="relative aspect-[3/1] max-h-[55svh] md:aspect-[2/1] w-full overflow-clip motion-safe:lg:absolute motion-safe:lg:inset-0 motion-safe:lg:aspect-auto motion-safe:lg:max-h-none">
      <motion.div
        role="img"
        aria-label="Phòng khách bày sofa rộng 228 cm, ghế bành, bàn tròn, kệ, đèn sàn, cây xanh và thảm"
        style={{ '--hero-scale': scale } as MotionStyle}
        className={cn(
          'relative size-full motion-safe:lg:scale-(--hero-scale)',
          HERO_STAGE_FIT_CLASS,
        )}
      >
        {/* Điện thoại và giảm chuyển động chỉ tải ảnh đủ đồ, desktop chỉ tải phòng trống. */}
        <picture>
          <source
            media={DESKTOP_MEDIA}
            srcSet={empty.props.srcSet}
            sizes={empty.props.sizes}
          />
          <img {...furnished.props} alt="" className="size-full object-cover" />
        </picture>
        <div aria-hidden className={cn(DESKTOP_ONLY, 'absolute inset-0')}>
          {HERO_ITEMS.map((item) => (
            <SceneItem key={item.id} item={item} progress={progress} />
          ))}
          <motion.div
            style={{ opacity: furnishedOpacity }}
            className="absolute inset-0"
          >
            <DesktopImage
              src={HERO_ROOM_IMAGES.furnished}
              width={HERO_ROOM_IMAGES.width}
              height={HERO_ROOM_IMAGES.height}
              sizes={STAGE_WIDTH_CSS}
              className="size-full object-cover"
            />
          </motion.div>
          <HeroRoomDimensions progress={progress} />
        </div>
      </motion.div>
    </div>
  );
}
