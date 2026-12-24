'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
    <section className="flex flex-1 items-center justify-center bg-page px-4 py-10 md:py-16">
      <motion.div
        layout={!prefersReducedMotion}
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
        transition={{
          layout: {
            duration: AUTH_MOTION.DURATION_ENTER,
            ease: AUTH_MOTION.EASE_OUT_EXPO,
          },
        }}
        className={cn('w-full', maxWidthClassName)}
      >
        <Card className="shadow-card gap-6 p-6 md:p-8">
          <CardHeader className="gap-2 text-center">
            <CardTitle className="text-headline tracking-[-0.02em] text-ink-strong">
              {title}
            </CardTitle>
            <CardDescription className="text-body text-muted">
              {description}
            </CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
          {footer ? (
            <CardFooter className="justify-center border-t border-line pt-5 text-label text-muted">
              {footer}
            </CardFooter>
          ) : null}
        </Card>
      </motion.div>
    </section>
  );
}
