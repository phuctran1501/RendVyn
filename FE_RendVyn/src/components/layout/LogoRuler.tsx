import { Logo } from '@/components/layout/Logo';

/** Logo của header nổi: chữ giãn rộng, cây thước nằm ngay dưới và khớp mép chữ. */
export function LogoRuler() {
  return (
    <Logo className="flex-col items-start justify-center gap-[3px] font-semibold tracking-[0.14em] text-ink-strong">
      <span className="mr-[-0.14em] leading-none">RENDVYN</span>
      <span aria-hidden className="relative block h-[7px] w-full">
        <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-ink" />
        <span className="absolute inset-y-0 left-0 w-[1.5px] bg-ink" />
        <span className="absolute inset-y-0 right-0 w-[1.5px] bg-ink" />
      </span>
    </Logo>
  );
}
