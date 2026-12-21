'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Box } from 'lucide-react';
import { Fragment } from 'react';
import { HeroTryButton } from '@/components/home/hero/HeroTryButton';
import { Button } from '@/components/ui/button';
import { easeSmooth, seg } from '@/components/home/hero/scroll-math';
import {
  useTextDrift,
  type HeroParallax,
} from '@/components/home/hero/useHeroParallax';
import { HERO_INTRO, HOME_PRODUCTS_ID } from '@/constants/home';

export const HERO_TITLE = 'Thử nội thất trong phòng của bạn trước khi mua';
export const HERO_DESCRIPTION =
  'Đặt sofa, bàn, kệ thật từ nhiều shop vào mô hình 3D của nhà bạn. Vừa hay chật, hợp màu hay không, thấy ngay.';

const WORDS = HERO_TITLE.split(' ');
/** Desktop ngắt dòng sau "trong" và "bạn" để tiêu đề thành 3 dòng. */
const LINE_BREAKS = [3, 6];

/** Nút gọn trên màn hẹp để vừa vùng chữ 44% chiều cao khung. */
const COMPACT_BUTTON =
  'max-[900px]:px-3 max-[900px]:text-label max-[900px]:[&_svg]:hidden';

const appear = (delay: number, duration: number) => ({
  duration,
  delay,
  ease: easeSmooth,
});

/** Nút của cảnh 1, dùng lại cho bản tĩnh khi giảm chuyển động. */
export function HeroActions() {
  const scrollToProducts = () => {
    document
      .getElementById(HOME_PRODUCTS_ID)
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-wrap gap-2 min-[901px]:gap-3">
      <HeroTryButton className={COMPACT_BUTTON} />
      <Button
        variant="secondary"
        onClick={scrollToProducts}
        className={COMPACT_BUTTON}
      >
        <Box aria-hidden strokeWidth={1.5} />
        Xem sản phẩm
      </Button>
    </div>
  );
}

interface HeroCopyProps {
  p: MotionValue<number>;
  parallax: HeroParallax;
  /** Mốc thời gian của chữ tính từ lúc started thành true. */
  started: boolean;
}

/** Chữ cảnh 1: hiện từng chữ khi tải, mờ và trôi lên khi cuộn, trôi ngược chiều parallax. */
export function HeroCopy({ p, parallax, started }: HeroCopyProps) {
  const [fadeFrom, fadeTo] = HERO_INTRO.textFade;
  const drift = useTextDrift(parallax);
  const opacity = useTransform(p, (value) => 1 - seg(value, fadeFrom, fadeTo));
  const lift = useTransform(
    p,
    (value) => -HERO_INTRO.textLift * seg(value, fadeFrom, fadeTo),
  );
  const y = useTransform([lift, drift.y], ([a, b]: number[]) => a + b);
  // Chữ mờ hẳn thì không nhận focus hay click, cuộn ngược lại thì dùng được.
  const visibility = useTransform(p, (value) =>
    value >= fadeTo ? 'hidden' : 'visible',
  );

  return (
    <motion.div
      style={{ opacity, x: drift.x, y, visibility }}
      className="flex w-full max-w-[46rem] flex-col items-start gap-2 min-[901px]:gap-4"
    >
      <h1 className="text-[1.375rem] leading-[1.25] font-bold text-ink-strong min-[901px]:text-display">
        {WORDS.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <motion.span
              initial={{
                y: '0.6em',
                rotate: 3,
                filter: 'blur(14px)',
                opacity: 0,
              }}
              animate={
                started
                  ? { y: 0, rotate: 0, filter: 'blur(0px)', opacity: 1 }
                  : undefined
              }
              transition={appear(
                HERO_INTRO.titleStart + index * HERO_INTRO.wordStagger,
                HERO_INTRO.wordDuration,
              )}
              className="inline-block"
            >
              {word}
              {index < WORDS.length - 1 ? '\u00A0' : ''}
            </motion.span>
            {LINE_BREAKS.includes(index) && (
              <br className="hidden min-[901px]:inline" />
            )}
          </Fragment>
        ))}
      </h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={started ? { opacity: 1, y: 0 } : undefined}
        transition={appear(HERO_INTRO.descAt, 0.8)}
        className="max-w-prose text-label text-ink min-[901px]:text-body"
      >
        {HERO_DESCRIPTION}
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={started ? { opacity: 1, y: 0 } : undefined}
        transition={appear(HERO_INTRO.actionsAt, 0.8)}
      >
        <HeroActions />
      </motion.div>
    </motion.div>
  );
}
