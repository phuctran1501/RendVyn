'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getShopChrome } from '@/components/layout/shop-chrome';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

const FOOTER_LINKS = [
  { href: ROUTES.PRODUCTS, label: 'Sản phẩm' },
  { href: ROUTES.SAMPLE_ROOMS, label: 'Không gian 3D mẫu' },
  { href: ROUTES.BECOME_SELLER, label: 'Mở cửa hàng' },
];

export function ShopFooter() {
  const { hasFooter } = getShopChrome(usePathname());
  if (!hasFooter) return null;

  return (
    <footer className="bg-primary-950 text-white">
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between',
        )}
      >
        <div className="flex max-w-md flex-col gap-1">
          <p className="text-title">RENDVYN</p>
          <p className="text-primary-100">
            Sàn nội thất đa nhà bán hàng, xem trước sản phẩm trong không gian
            sống của bạn.
          </p>
        </div>
        <nav aria-label="Liên kết cuối trang">
          <ul className="flex flex-col md:flex-row md:gap-6">
            {FOOTER_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-control underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
