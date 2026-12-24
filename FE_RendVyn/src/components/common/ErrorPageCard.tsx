'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { type LucideIcon, SearchX, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AUTH_MOTION } from '@/constants/auth';
import { useMotionPreset } from '@/hooks/useMotionPreset';

export type ErrorPageIcon = 'shield-alert' | 'search-x';

const ERROR_PAGE_ICONS: Record<ErrorPageIcon, LucideIcon> = {
  'shield-alert': ShieldAlert,
  'search-x': SearchX,
};

interface ErrorPageCardProps {
  icon: ErrorPageIcon;
  code: string;
  title: string;
  description: string;
  actions: ReactNode;
}

export function ErrorPageCard({
  icon,
  code,
  title,
  description,
  actions,
}: ErrorPageCardProps) {
  const Icon = ERROR_PAGE_ICONS[icon];
  const prefersReducedMotion = useReducedMotion();
  const fadePreset = useMotionPreset('fade');

  return (
    <section className="flex flex-1 items-center justify-center bg-page px-4 py-10 md:py-16">
      <motion.div
        variants={
          prefersReducedMotion
            ? fadePreset
            : {
                hidden: { opacity: 0, y: 12 },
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
        className="w-full max-w-[480px]"
      >
        <Card className="shadow-card p-6 text-center md:p-8">
          <CardContent className="flex flex-col items-center gap-5 py-2">
            <div className="flex items-center gap-3 text-primary">
              <Icon aria-hidden strokeWidth={1.5} className="size-8" />
              <span className="text-display leading-none tracking-[-0.03em] tabular-nums">
                {code}
              </span>
            </div>

            <div className="flex max-w-sm flex-col gap-2">
              <h1 className="text-headline tracking-[-0.02em] text-ink-strong">
                {title}
              </h1>
              <p className="text-body text-muted">{description}</p>
            </div>

            <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              {actions}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
