'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { AUTH_MOTION } from '@/constants/auth';
import { useMotionPreset } from '@/hooks/useMotionPreset';
import { cn } from '@/lib/utils';

interface AuthCardShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Chiều rộng tối đa của thẻ theo spec từng trang (`420px` / `440px` / `460px`). */
  maxWidthClassName?: string;
}

export function AuthCardShell({
  title,
  description,
  children,
  footer,
  maxWidthClassName = 'max-w-[420px]',
}: AuthCardShellProps) {
  const prefersReducedMotion = useReducedMotion();
  const fadePreset = useMotionPreset('fade');

  return (
    <section className="flex flex-1 items-start justify-center bg-page px-4 py-8 sm:items-center md:py-12">
      <motion.div
        variants={
          prefersReducedMotion
            ? fadePreset
            : {
                hidden: { opacity: 0, y: 10 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: AUTH_MOTION.DURATION_ENTER,
                    ease: AUTH_MOTION.EASE_OUT_EXPO,
                  },
                },
              }
        }
        initial="hidden"
        animate="visible"
        className={cn(
          'w-full min-w-0 rounded-card border border-line bg-white p-6 shadow-card md:p-7',
          maxWidthClassName,
        )}
      >
        <div className="mb-6 flex flex-col gap-1.5 text-center">
          <h1 className="text-headline leading-tight tracking-[-0.02em] text-ink-strong">
            {title}
          </h1>
          <p className="text-label leading-relaxed text-muted">{description}</p>
        </div>

        <div className="min-w-0">{children}</div>

        {footer ? (
          <div className="mt-6 border-t border-line pt-4 text-center text-label text-muted">
            {footer}
          </div>
        ) : null}
      </motion.div>
    </section>
  );
}
