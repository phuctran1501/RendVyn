'use client';

import Link from 'next/link';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/constants/routes';
import { useCategories } from '@/hooks/useCatalogOptions';

const MAX_CATEGORIES = 8;
const GRID_CLASS = 'grid grid-cols-2 gap-3 md:grid-cols-4';

export function FeaturedCategoriesSkeleton() {
  return (
    <div role="status" className={GRID_CLASS}>
      <span className="sr-only">Đang tải danh mục</span>
      {Array.from({ length: MAX_CATEGORIES }, (_, index) => (
        <Skeleton key={index} className="h-16 rounded-card" />
      ))}
    </div>
  );
}

export function FeaturedCategories() {
  const { data, error, isPending, isFetching, refetch } = useCategories();

  if (isPending) return <FeaturedCategoriesSkeleton />;
  if (error) {
    return (
      <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
    );
  }

  const roots = data
    .filter(({ parentId }) => !parentId)
    .slice(0, MAX_CATEGORIES);
  if (roots.length === 0) {
    return <p className="text-muted">Chưa có danh mục nào.</p>;
  }

  return (
    <ul className={GRID_CLASS}>
      {roots.map(({ id, name }) => (
        <li key={id} className="min-w-0">
          <Link
            href={`${ROUTES.PRODUCTS}?${new URLSearchParams({ categoryId: id })}`}
            className="flex h-full min-h-16 items-center rounded-card border border-line bg-white px-4 py-3 font-semibold transition-colors duration-150 hover:border-line-strong hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
          >
            <span className="min-w-0 break-words">{name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
