'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { CLOSE_BUTTON_CLASS, OVERLAY_CLASS } from '@/components/ui/overlay';
import { cn } from '@/lib/utils';

export {
  Dialog as Sheet,
  DialogClose as SheetClose,
  DialogDescription as SheetDescription,
  DialogHeader as SheetHeader,
  DialogTitle as SheetTitle,
  DialogTrigger as SheetTrigger,
} from '@/components/ui/dialog';

const sheetVariants = cva(
  [
    'fixed z-50 flex flex-col gap-4 overflow-y-auto bg-white p-6 shadow-card-hover focus:outline-none',
    'data-[state=closed]:animate-panel-out data-[state=open]:animate-panel-in',
    'motion-reduce:data-[state=closed]:animate-fade-out motion-reduce:data-[state=open]:animate-fade-in',
  ],
  {
    variants: {
      side: {
        right:
          'inset-y-0 right-0 w-[calc(100%-3rem)] max-w-sm rounded-l-dialog [--panel-x:100%]',
        left: 'inset-y-0 left-0 w-[calc(100%-3rem)] max-w-sm rounded-r-dialog [--panel-x:-100%]',
        bottom:
          'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-dialog pb-[max(1.5rem,env(safe-area-inset-bottom))] [--panel-y:100%]',
      },
    },
    defaultVariants: { side: 'right' },
  },
);

type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof sheetVariants>;

export function SheetContent({
  className,
  side,
  children,
  ...props
}: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={OVERLAY_CLASS} />
      <DialogPrimitive.Content
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        <DialogPrimitive.Close aria-label="Đóng" className={CLOSE_BUTTON_CLASS}>
          <X aria-hidden strokeWidth={1.5} className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
