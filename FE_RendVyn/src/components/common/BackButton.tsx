'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { AUTH_MOTION } from '@/constants/auth';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

interface BackButtonProps {
  label?: string;
  fallbackHref?: string;
  preferAccountWhenAuthenticated?: boolean;
  className?: string;
}

export function BackButton({
  label = 'Quay lại trang trước',
  fallbackHref = ROUTES.HOME,
  preferAccountWhenAuthenticated = false,
  className,
}: BackButtonProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    const target =
      preferAccountWhenAuthenticated && isAuthenticated
        ? ROUTES.ACCOUNT
        : fallbackHref;
    router.push(target);
  }

  return (
    <motion.div
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      transition={{
        duration: AUTH_MOTION.DURATION_FAST,
        ease: AUTH_MOTION.EASE_OUT_EXPO,
      }}
      className="w-full sm:w-auto"
    >
      <Button
        type="button"
        variant="secondary"
        onClick={handleBack}
        className={cn('w-full sm:w-auto', className)}
      >
        <ArrowLeft aria-hidden strokeWidth={1.5} />
        {label}
      </Button>
    </motion.div>
  );
}
