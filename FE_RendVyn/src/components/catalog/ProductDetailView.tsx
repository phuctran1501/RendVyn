'use client';

import { useQuery } from '@tanstack/react-query';
import { SearchX } from 'lucide-react';
import Link from 'next/link';
import { catalogApi } from '@/api/catalogApi';
import { ProductDetailContent } from '@/components/catalog/ProductDetailContent';
import { ProductDetailSkeleton } from '@/components/catalog/ProductDetailSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Button } from '@/components/ui/button';
import { QUERY_KEYS } from '@/constants/query-keys';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage, getErrorStatus } from '@/lib/api-error';

export function ProductDetailView({ slug }: { slug: string }) {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: QUERY_KEYS.PRODUCT_DETAIL(slug),
    queryFn: () => catalogApi.getProductBySlug(slug),
    select: (response) => response.data,
  });

  if (isPending) return <ProductDetailSkeleton />;
  if (getErrorStatus(error) === 404) {
    return (
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy sản phẩm"
        description={getErrorMessage(error)}
        action={
          <Button asChild>
            <Link href={ROUTES.PRODUCTS}>Về danh sách sản phẩm</Link>
          </Button>
        }
      />
    );
  }
  if (!data) {
    return (
      <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
    );
  }
  return <ProductDetailContent key={data.id} product={data} />;
}
