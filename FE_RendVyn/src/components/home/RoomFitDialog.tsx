'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import Link from 'next/link';
import { RoomFitForm } from '@/components/home/RoomFitForm';
import { Button } from '@/components/ui/button';
import { CLOSE_BUTTON_CLASS } from '@/components/ui/overlay';
import { ROUTES } from '@/constants/routes';
import {
  closeRoomFitDialog,
  openRoomFitDialog,
  useRoomFitDialogOpen,
} from '@/hooks/useRoomFitDialog';

const TRANSITION = { duration: 0.5, ease: 'easeOut' as const };

/** Hộp thoại "Phòng bạn còn trống chỗ nào?", mở bằng openRoomFitDialog(). */
export function RoomFitDialog() {
  const open = useRoomFitDialogOpen();
  const reduced = useReducedMotion() ?? false;
  const hidden = reduced ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.96 };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) =>
        next ? openRoomFitDialog() : closeRoomFitDialog()
      }
    >
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-primary-950/30 backdrop-blur-[6px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={TRANSITION}
              />
            </DialogPrimitive.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
              <DialogPrimitive.Content asChild forceMount>
                <motion.div
                  className="pointer-events-auto relative flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-dialog bg-white p-6 shadow-raised focus:outline-none"
                  initial={hidden}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={hidden}
                  transition={TRANSITION}
                >
                  <div className="flex flex-col gap-2 pr-10">
                    <DialogPrimitive.Title className="text-title text-ink-strong">
                      Phòng bạn còn trống chỗ nào?
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="text-body text-muted">
                      Nhập kích thước phòng khách, xem bộ sofa, bàn, kệ có vừa
                      không.
                    </DialogPrimitive.Description>
                  </div>
                  <RoomFitForm />
                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button asChild variant="secondary">
                      <Link
                        href={ROUTES.SAMPLE_ROOMS}
                        onClick={closeRoomFitDialog}
                      >
                        Xem không gian mẫu
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href={ROUTES.ROOMS} onClick={closeRoomFitDialog}>
                        Dựng phòng của bạn
                      </Link>
                    </Button>
                  </div>
                  <DialogPrimitive.Close
                    aria-label="Đóng"
                    className={CLOSE_BUTTON_CLASS}
                  >
                    <X aria-hidden strokeWidth={1.5} className="size-5" />
                  </DialogPrimitive.Close>
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
