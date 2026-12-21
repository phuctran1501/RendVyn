'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { forwardRef, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Thước nhỏ bên phải tab đang chọn, chạy ra từ phải sang trái. */
function TabRuler({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 44 8"
      className="h-2 w-11 shrink-0 text-ink-strong"
      style={{ transformOrigin: 'right center' }}
      initial={false}
      animate={{ scaleX: active ? 1 : 0 }}
      transition={{ duration: reduced ? 0 : 0.4, ease: [0.22, 0.8, 0.24, 1] }}
    >
      <path
        d="M0.5 4H43.5M0.5 0.5V7.5M43.5 0.5V7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
      />
    </motion.svg>
  );
}

interface BuyingTabProps extends ComponentProps<'button'> {
  label: string;
  active: boolean;
}

/** Một tab chữ lớn: đang chọn thì đậm, thụt vào 16px và có thước nhỏ bên phải. */
export const BuyingTab = forwardRef<HTMLButtonElement, BuyingTabProps>(
  function BuyingTab({ label, active, className, ...props }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'flex min-h-20 w-full cursor-pointer items-center justify-between gap-4 border-t border-line py-5 text-left text-title transition-[padding,color] duration-250 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none focus-visible:ring-inset lg:min-h-[120px] lg:text-headline',
          active
            ? 'pl-4 font-bold text-ink-strong'
            : 'pl-0 font-semibold text-muted hover:text-ink',
          className,
        )}
        {...props}
      >
        <span>{label}</span>
        <TabRuler active={active} />
      </button>
    );
  },
);
