import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

export function Logo() {
  return (
    <Link
      href={ROUTES.HOME}
      aria-label="RENDVYN, về trang chủ"
      className="inline-flex min-h-11 items-center rounded-control text-title font-bold text-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
    >
      RENDVYN
    </Link>
  );
}
