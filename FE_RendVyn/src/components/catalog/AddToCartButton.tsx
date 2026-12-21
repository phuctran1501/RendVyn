'use client';

import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMotionPreset } from '@/hooks/useMotionPreset';

interface AddToCartButtonProps {
  label?: string;
  isPending: boolean;
  isAdded: boolean;
  disabled: boolean;
  onClick: () => void;
  className?: string;
}

export function AddToCartButton({
  label = 'Thêm vào giỏ',
  isPending,
  isAdded,
  disabled,
  onClick,
  className,
}: AddToCartButtonProps) {
  const added = useMotionPreset('added');

  return (
    <Button
      className={className}
      disabled={disabled}
      isLoading={isPending}
      onClick={onClick}
    >
      {!isPending && <ShoppingCart aria-hidden strokeWidth={1.5} />}
      <motion.span
        key={String(isAdded)}
        variants={added}
        initial={isAdded ? 'hidden' : false}
        animate="visible"
      >
        {isAdded ? 'Đã thêm' : label}
      </motion.span>
    </Button>
  );
}
