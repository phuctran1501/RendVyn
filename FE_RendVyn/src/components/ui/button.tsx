import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 border border-transparent text-body font-semibold',
    'transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted',
    '[&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary:
          'rounded-full bg-primary text-white not-disabled:hover:bg-primary-dark not-disabled:active:bg-primary-950',
        secondary:
          'rounded-control bg-primary-100 text-primary not-disabled:hover:border-primary-200 not-disabled:active:bg-primary-200',
        danger:
          'rounded-control bg-danger-strong text-white not-disabled:hover:brightness-95 not-disabled:active:brightness-85',
      },
      size: {
        default: 'px-6 py-2',
        icon: 'size-11 rounded-full',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

interface ButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** Áp kiểu nút lên phần tử con, ví dụ Link. Không dùng cùng isLoading. */
  asChild?: boolean;
  isLoading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  isLoading = false,
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading && (
        <LoaderCircle aria-hidden strokeWidth={1.5} className="animate-spin" />
      )}
      {children}
    </button>
  );
}
