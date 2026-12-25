'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { type ComponentProps, useState } from 'react';
import { Input } from '@/components/ui/input';
import { AUTH_MOTION } from '@/constants/auth';
import { cn } from '@/lib/utils';

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'>;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        type={visible ? 'text' : 'password'}
        className={cn('pr-12', className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-control text-muted transition-all duration-150 hover:text-ink active:scale-95 motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={visible ? 'eye-off' : 'eye'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
      </button>
    </div>
  );
}
