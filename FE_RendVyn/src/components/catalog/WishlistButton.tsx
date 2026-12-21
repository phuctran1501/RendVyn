'use client';

import { Heart } from 'lucide-react';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { useWishlistToggle } from '@/hooks/useWishlist';
import { cn } from '@/lib/utils';

interface WishlistButtonProps {
  productId: string;
  productName: string;
  /** icon cho thẻ sản phẩm, full cho trang chi tiết. */
  variant?: 'icon' | 'full';
}

export function WishlistButton({
  productId,
  productName,
  variant = 'icon',
}: WishlistButtonProps) {
  const { isWishlisted, isPending, isDisabled, isVisible, toggle } =
    useWishlistToggle(productId);

  if (!isVisible) return null;

  const icon = (
    <Heart
      aria-hidden
      strokeWidth={1.5}
      className={cn('size-5', isWishlisted && 'fill-current')}
    />
  );

  if (variant === 'full') {
    return (
      <Button
        variant="secondary"
        disabled={isDisabled}
        isLoading={isPending}
        aria-pressed={isWishlisted}
        onClick={toggle}
      >
        {!isPending && icon}
        Yêu thích
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Yêu thích ${productName}`}
      aria-pressed={isWishlisted}
      aria-busy={isPending || undefined}
      disabled={isDisabled}
      onClick={toggle}
      className={cn(
        ICON_BUTTON_CLASS,
        'disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent',
        isWishlisted && 'text-primary',
        isPending && 'animate-pulse motion-reduce:animate-none',
      )}
    >
      {icon}
    </button>
  );
}
