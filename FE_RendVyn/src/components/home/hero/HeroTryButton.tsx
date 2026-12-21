'use client';

import { Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { openRoomFitDialog } from '@/hooks/useRoomFitDialog';
import { cn } from '@/lib/utils';

/** Nút "Thử trong phòng của bạn" (cảnh 1 và cảnh 6), mở hộp thoại kích thước phòng. */
export function HeroTryButton({ className }: { className?: string }) {
  return (
    <Button onClick={openRoomFitDialog} className={cn(className)}>
      <Layers aria-hidden strokeWidth={1.5} />
      Thử trong phòng của bạn
    </Button>
  );
}
