'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  /** Dùng danger cho việc khó hoàn tác: hủy đơn, xóa phòng, khóa tài khoản. */
  variant?: 'primary' | 'danger';
  isLoading?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  variant = 'primary',
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  // Đang gửi thì không cho đóng, tránh tưởng nhầm là đã hủy thao tác.
  const handleOpenChange = (nextOpen: boolean) => {
    if (!isLoading) onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="secondary"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            Quay lại
          </Button>
          <Button
            variant={variant}
            isLoading={isLoading}
            onClick={() => onConfirm()}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
