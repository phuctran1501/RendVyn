'use client';

import { useQuery } from '@tanstack/react-query';
import { Package, RotateCcw } from 'lucide-react';
import { catalogApi } from '@/api/catalogApi';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  HOME_PRODUCT_GRID_CLASS,
  HOME_PRODUCT_PARAMS,
} from '@/constants/home-product';
import { QUERY_KEYS } from '@/constants/query-keys';
import { HomeProductCard } from './HomeProductCard';

// TODO: bộ lọc chip (Hợp với nhà bạn, Góc bo tròn, Không có kính, Cố định được vào tường) chờ API có thuộc tính này, xem mục Khu sản phẩm trong docs/ui-ux/home-effects.md.
const FEATURED_PARAMS = HOME_PRODUCT_PARAMS;

export function FeaturedProductsSkeleton() {
  return (
    <div role="status" className={HOME_PRODUCT_GRID_CLASS}>
      <span className="sr-only">Đang tải</span>
      {Array.from({ length: FEATURED_PARAMS.limit }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-card bg-white shadow-card"
        >
          <Skeleton className="aspect-[1/0.92] rounded-none" />
          <div className="flex flex-col gap-2 p-5">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeaturedProducts() {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: QUERY_KEYS.PRODUCT_LIST(FEATURED_PARAMS),
    queryFn: () => catalogApi.getProducts(FEATURED_PARAMS),
    select: (response) => response.data.items,
  });

  if (isPending) return <FeaturedProductsSkeleton />;
  if (error) {
    return (
      <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="Hiện chưa có sản phẩm mở bán trên sàn."
        action={
          <Button
            variant="secondary"
            isLoading={isFetching}
            onClick={() => refetch()}
          >
            {!isFetching && <RotateCcw aria-hidden strokeWidth={1.5} />}
            Tải lại
          </Button>
        }
      />
    );
  }

  return (
    <ul className={HOME_PRODUCT_GRID_CLASS}>
      {data.map((product) => (
        <li key={product.id} className="min-w-0">
          <HomeProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
