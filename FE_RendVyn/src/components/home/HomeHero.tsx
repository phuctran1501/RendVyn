'use client';

import {
  motion,
  useScroll,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { ArrowRight, Box, Layers } from 'lucide-react';
import Link from 'next/link';
import { useRef } from 'react';
import { HeroRoomScene } from '@/components/home/HeroRoomScene';
import { Button } from '@/components/ui/button';
import {
  HERO_HEADER_PX,
  HERO_SCROLL,
  HERO_STAGE_FIT_CLASS,
  HOME_PRODUCTS_ID,
} from '@/constants/home';
import { ROUTES } from '@/constants/routes';

/**
 * Desktop: section cao, khung sticky dưới header giữ cảnh phòng, tiến độ cuộn dựng đồ vào phòng.
 * Điện thoại hoặc giảm chuyển động: ảnh tĩnh rồi tới chữ, không ghim (chọn nhánh bằng CSS).
 */
export function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  // Tiến độ 0 khi khung bắt đầu dính, 1 khi khung hết dính.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: [`start ${HERO_HEADER_PX}px`, 'end end'],
  });
  const textOpacity = useTransform(
    scrollYProgress,
    HERO_SCROLL.textFade,
    [1, 0],
  );
  // Chữ mờ hẳn thì không nhận focus hay click, cuộn ngược lại thì dùng được.
  const textVisibility = useTransform(scrollYProgress, (value) =>
    value >= HERO_SCROLL.textFade[1] ? 'hidden' : 'visible',
  );

  const textVars = {
    '--hero-text-o': textOpacity,
    '--hero-text-v': textVisibility,
  } as MotionStyle;

  return (
    <section
      ref={sectionRef}
      className="border-b border-line bg-white motion-safe:lg:h-[280svh]"
    >
      {/* Giá trị 61px và 122px khớp HERO_HEADER_PX. */}
      <div className="relative motion-safe:lg:sticky motion-safe:lg:top-[61px] motion-safe:lg:h-[calc(100svh-61px)] motion-safe:lg:overflow-clip">
        <HeroRoomScene progress={scrollYProgress} />
        <div className="motion-safe:lg:absolute motion-safe:lg:inset-0">
          <div className={HERO_STAGE_FIT_CLASS}>
            <motion.div
              style={textVars}
              className="mx-auto flex w-full max-w-7xl flex-col items-start gap-4 px-4 py-4 md:gap-6 md:px-6 md:py-8 lg:px-8 motion-safe:lg:absolute motion-safe:lg:top-[21%] motion-safe:lg:left-[max(26%,calc(50%-50vw+2rem))] motion-safe:lg:mx-0 motion-safe:lg:w-[min(36rem,calc(100vw-4rem))] motion-safe:lg:gap-4 motion-safe:lg:max-w-none motion-safe:lg:p-0 motion-safe:lg:opacity-(--hero-text-o) motion-safe:lg:[visibility:var(--hero-text-v)]"
            >
              <h1 className="text-display text-balance text-ink-strong">
                Đo vừa phòng rồi mới mua
              </h1>
              <p className="max-w-prose text-ink">
                Nội thất từ nhiều cửa hàng, món nào cũng ghi rõ kích thước. Xem
                thử trong phòng 3D, hoặc mua ngay như bình thường.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href={ROUTES.SAMPLE_ROOMS}>
                    <Box aria-hidden strokeWidth={1.5} />
                    Khám phá không gian 3D mẫu
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  {/* Khách chưa đăng nhập được guard của /rooms dẫn sang trang đăng nhập. */}
                  <Link href={ROUTES.ROOMS}>
                    <Layers aria-hidden strokeWidth={1.5} />
                    Tạo phòng 3D của tôi
                  </Link>
                </Button>
              </div>
              <a
                href={`#${HOME_PRODUCTS_ID}`}
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 motion-safe:lg:text-ink-strong hover:underline focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
              >
                Bỏ qua, xem sản phẩm
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
