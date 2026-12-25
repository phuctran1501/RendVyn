'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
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
    <Button
      type="button"
      variant="secondary"
      onClick={handleBack}
      className={cn(
        'w-full whitespace-nowrap active:scale-[0.98] motion-reduce:active:scale-100 sm:w-auto',
        className,
      )}
    >
      <ArrowLeft aria-hidden strokeWidth={1.5} />
      {label}
    </Button>
  );
}
