'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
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
  const fadePreset = useMotionPreset('fade');

  return (
    <section className="flex flex-1 items-start justify-center bg-page px-4 py-8 sm:items-center md:py-12">
      <motion.div
        variants={fadePreset}
        initial="hidden"
        animate="visible"
        className={cn(
          'w-full min-w-0 rounded-card border border-line bg-white p-6 shadow-card md:p-8',
          maxWidthClassName,
        )}
      >
        <header className="mb-6 flex flex-col gap-1.5 text-left">
          <h1 className="text-headline leading-[1.25] tracking-[-0.025em] text-balance text-ink-strong">
            {title}
          </h1>
          <p className="text-body leading-relaxed text-pretty text-muted">
            {description}
          </p>
        </header>

        <div className="min-w-0">{children}</div>

        {footer ? (
          <footer className="mt-6 border-t border-line pt-4 text-center text-label font-normal text-muted">
            {footer}
          </footer>
        ) : null}
      </motion.div>
    </section>
  );
}
