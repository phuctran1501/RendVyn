'use client';

import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { HOME_PRODUCTS_ID } from '@/constants/home';
import { cn } from '@/lib/utils';

const HIDE_AFTER_P = 4.7;

/** Nút "Bỏ qua" cuộn thẳng tới khu sản phẩm, ẩn khi gần hết đoạn mở đầu. */
export function HeroSkipButton({ p }: { p: MotionValue<number> }) {
  const [hidden, setHidden] = useState(false);
  useMotionValueEvent(p, 'change', (value) => setHidden(value > HIDE_AFTER_P));

  return (
    <Button
      variant="secondary"
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      onClick={() =>
        document
          .getElementById(HOME_PRODUCTS_ID)
          ?.scrollIntoView({ behavior: 'smooth' })
      }
      className={cn(
        'absolute right-3 bottom-[calc(44%+0.5rem+3px)] z-30 bg-white px-3 text-label transition-opacity duration-150 min-[901px]:right-4 min-[901px]:bottom-[calc(1rem+3px)] min-[901px]:px-6 min-[901px]:text-body',
        hidden && 'pointer-events-none opacity-0',
      )}
    >
      Bỏ qua
      <ArrowDown aria-hidden strokeWidth={1.5} />
    </Button>
  );
}
