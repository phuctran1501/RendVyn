'use client';

import { useQuery } from '@tanstack/react-query';
import { Package, RotateCcw } from 'lucide-react';
import { catalogApi } from '@/api/catalogApi';
import { ProductCard } from '@/components/catalog/ProductCard';
import { PRODUCT_GRID_CLASS } from '@/components/catalog/styles';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { QUERY_KEYS } from '@/constants/query-keys';

const FEATURED_PARAMS = { sort: 'popular', limit: 8 } as const;

export function FeaturedProductsSkeleton() {
  return (
    <LoadingSkeleton
      variant="card"
      count={FEATURED_PARAMS.limit}
      className={PRODUCT_GRID_CLASS}
    />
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
    <ul className={PRODUCT_GRID_CLASS}>
      {data.map((product) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
