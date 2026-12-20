'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Scale } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { catalogApi } from '@/api/catalogApi';
import { AddCompareDialog } from '@/components/catalog/AddCompareDialog';
import { CompareSkeleton } from '@/components/catalog/CompareSkeleton';
import { CompareTable } from '@/components/catalog/CompareTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Button } from '@/components/ui/button';
import { COMPARE_PARAM, MIN_COMPARE } from '@/constants/product-filters';
import { QUERY_KEYS } from '@/constants/query-keys';
import {
  buildCompareUrl,
  buildPickProductsUrl,
  isUuid,
  parseCompareIds,
} from '@/utils/product';

export function CompareView() {
  const router = useRouter();
  const ids = parseCompareIds(useSearchParams().get(COMPARE_PARAM));
  const validIds = ids.filter(isUuid);
  const hasEnough = validIds.length >= MIN_COMPARE;

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: QUERY_KEYS.PRODUCT_COMPARE(ids),
    queryFn: () => catalogApi.compareProducts(ids),
    select: (response) => response.data,
    enabled: hasEnough,
    placeholderData: keepPreviousData,
  });

  const renderResult = () => {
    if (hasEnough && isPending) return <CompareSkeleton />;
    if (hasEnough && error) {
      return (
        <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
      );
    }
    // Dữ liệu cũ được giữ lúc tải lại nên lọc theo URL để món vừa xóa biến mất ngay.
    const products = data?.filter(({ id }) => ids.includes(id)) ?? [];
    if (!hasEnough || products.length < MIN_COMPARE) {
      return (
        <EmptyState
          icon={Scale}
          title="Hãy chọn ít nhất 2 sản phẩm để so sánh kích thước và giá bán."
          action={
            <Button asChild>
              <Link href={buildPickProductsUrl(validIds)}>
                Chọn sản phẩm ngay
              </Link>
            </Button>
          }
        />
      );
    }
    return (
      <CompareTable
        products={products}
        onRemove={(productId) =>
          router.replace(buildCompareUrl(ids.filter((id) => id !== productId)))
        }
      />
    );
  };

  return (
    <>
      <div>
        <AddCompareDialog
          selectedIds={ids}
          onAdd={(productId) =>
            router.replace(buildCompareUrl([...ids, productId]))
          }
        />
      </div>
      {renderResult()}
    </>
  );
}
