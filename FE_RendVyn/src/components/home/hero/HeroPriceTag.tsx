'use client';

import { motion, useTransform, type MotionValue } from 'framer-motion';
import Link from 'next/link';
import type { Fit } from '@/components/home/hero/price-tag-fit';
import { easeBack, seg } from '@/components/home/hero/scroll-math';
import {
  HERO_PRICE_TAG_FX,
  type HeroPriceTag as HeroPriceTagData,
} from '@/constants/home-price-tags';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/utils/format';

export function HeroPriceTag({
  tag,
  index,
  p,
  dot,
  fit,
  labelRef,
}: {
  tag: HeroPriceTagData;
  index: number;
  p: MotionValue<number>;
  dot: readonly [number, number];
  fit: Fit | undefined;
  labelRef: (node: HTMLAnchorElement | null) => void;
}) {
  const { start, step, span, needle, rise } = HERO_PRICE_TAG_FX;
  const dotSize = HERO_PRICE_TAG_FX.dot;
  const from = start + index * step;
  const t = useTransform(p, (value) => seg(value, from, from + span));
  const bounce = useTransform(t, easeBack);
  const scale = useTransform(bounce, (value) => 0.4 + 0.6 * value);
  const y = useTransform(bounce, (value) => rise * (1 - value));
  const opacity = useTransform(t, (value) => seg(value, 0, 0.3));
  const visibility = useTransform(opacity, (value) =>
    value > 0 ? 'inherit' : 'hidden',
  );
  // Tìm theo tên món: trang /products đọc tham số q (xem SearchForm).
  const href = `${ROUTES.PRODUCTS}?${new URLSearchParams({ q: tag.name })}`;
  const price = formatVnd(tag.price);
  const below = fit?.below ?? 0;

  return (
    <div
      className={cn(
        'absolute',
        tag.hideOnNarrow && 'max-[900px]:hidden',
        // invisible (không phải hidden) để vẫn đo được kích thước nhãn khi canh lại.
        fit?.hidden && 'invisible',
      )}
      style={{ left: `${dot[0]}%`, top: `${dot[1]}%` }}
    >
      <motion.div
        style={{
          scale,
          y,
          opacity,
          visibility,
          ...(below
            ? { top: -dotSize / 2, transformOrigin: '50% 0%' }
            : { bottom: -dotSize / 2, transformOrigin: '50% 100%' }),
        }}
        className={cn(
          'pointer-events-auto absolute left-0 flex -translate-x-1/2 items-center',
          below ? 'flex-col-reverse' : 'flex-col',
        )}
      >
        <Link
          ref={labelRef}
          href={href}
          aria-label={`Xem ${tag.name}, ${price}`}
          style={{
            position: 'relative',
            left: fit?.shift ?? 0,
            top: fit?.drop ?? 0,
          }}
          className="flex min-h-11 flex-col justify-center rounded-control bg-white/[0.84] px-3 py-1.5 shadow-card backdrop-blur-[18px] focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
        >
          <span className="text-label whitespace-nowrap text-ink max-[900px]:hidden">
            {tag.name}
          </span>
          <span className="text-body font-semibold whitespace-nowrap text-ink-strong max-[900px]:text-label">
            {price}
          </span>
        </Link>
        <span
          aria-hidden
          className="w-px bg-primary"
          style={{ height: below || needle }}
        />
        <span
          aria-hidden
          className="rounded-full bg-primary"
          style={{ width: dotSize, height: dotSize }}
        />
      </motion.div>
    </div>
  );
}
