'use client';

import Link from 'next/link';
import { useCategories } from '@/hooks/useCatalogOptions';
import { ROUTES } from '@/constants/routes';

const NAV_LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-control px-3 font-semibold whitespace-nowrap hover:text-primary focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none motion-reduce:transition-none';

const MAX_CATEGORY_LINKS = 3;
const QUESTIONS_HREF = '#home-questions';

export function FloatingNav() {
  const { data } = useCategories();
  const categories = (data ?? [])
    .filter((category) => !category.parentId)
    .slice(0, MAX_CATEGORY_LINKS);

  return (
    <nav aria-label="Danh mục chính" className="hidden xl:block">
      <ul className="flex items-center gap-1">
        {categories.length === 0 ? (
          <li>
            <Link href={ROUTES.PRODUCTS} className={NAV_LINK_CLASS}>
              Tất cả sản phẩm
            </Link>
          </li>
        ) : (
          categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`${ROUTES.PRODUCTS}?${new URLSearchParams({ categoryId: category.id })}`}
                className={NAV_LINK_CLASS}
              >
                {category.name}
              </Link>
            </li>
          ))
        )}
        <li>
          <a href={QUESTIONS_HREF} className={NAV_LINK_CLASS}>
            Hợp với nhà bạn
          </a>
        </li>
      </ul>
    </nav>
  );
}
