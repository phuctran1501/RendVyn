'use client';

import { motion } from 'framer-motion';
import { type LucideIcon, SearchX, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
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
  const fadePreset = useMotionPreset('fade');

  return (
    <section className="flex flex-1 items-center justify-center bg-page px-4 py-10 md:py-16">
      <motion.div
        variants={fadePreset}
        initial="hidden"
        animate="visible"
        className="w-full max-w-[480px]"
      >
        <Card className="shadow-card p-6 text-center md:p-10">
          <CardContent className="flex flex-col items-center gap-6 py-1">
            <div className="flex flex-col items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-card border border-line bg-surface text-primary">
                <Icon aria-hidden strokeWidth={1.5} className="size-6" />
              </span>
              <span className="text-display leading-none tracking-[-0.03em] text-primary tabular-nums">
                {code}
              </span>
            </div>

            <div className="flex max-w-sm flex-col gap-2">
              <h1 className="text-headline leading-[1.25] tracking-[-0.025em] text-balance text-ink-strong">
                {title}
              </h1>
              <p className="text-body leading-relaxed text-pretty text-muted">
                {description}
              </p>
            </div>

            <div className="mt-1 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              {actions}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
