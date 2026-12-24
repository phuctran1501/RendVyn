'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { Input } from '@/components/ui/input';
import { AUTH_MOTION } from '@/constants/auth';
import { cn } from '@/lib/utils';

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'>;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative">
      <Input
        type={visible ? 'text' : 'password'}
        className={cn('pr-12', className)}
        {...props}
      />
      <motion.button
        type="button"
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-control text-muted transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={visible ? 'eye-off' : 'eye'}
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
            }
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
            }
            transition={{
              duration: AUTH_MOTION.DURATION_FAST,
              ease: AUTH_MOTION.EASE_OUT_EXPO,
            }}
            className="inline-flex items-center justify-center"
          >
            {visible ? (
              <EyeOff aria-hidden strokeWidth={1.5} className="size-4" />
            ) : (
              <Eye aria-hidden strokeWidth={1.5} className="size-4" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
