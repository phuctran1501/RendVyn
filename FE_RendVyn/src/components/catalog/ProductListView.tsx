'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { catalogApi } from '@/api/catalogApi';
import { ActiveFilterChips } from '@/components/catalog/ActiveFilterChips';
import { CompareFloatingBar } from '@/components/catalog/CompareFloatingBar';
import { CompareToggle } from '@/components/catalog/CompareToggle';
import { ProductCard } from '@/components/catalog/ProductCard';
import {
  ProductFilterSheet,
  ProductFilterSidebar,
} from '@/components/catalog/ProductFilterPanel';
import { ProductListToolbar } from '@/components/catalog/ProductListToolbar';
import { PRODUCT_GRID_CLASS } from '@/components/catalog/styles';
import { WishlistButton } from '@/components/catalog/WishlistButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { Button } from '@/components/ui/button';
import { MAX_COMPARE, PRODUCTS_PER_PAGE } from '@/constants/product-filters';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useProductListQuery } from '@/hooks/useProductListQuery';
import { cn } from '@/lib/utils';

export function ProductListView() {
  const {
    filters,
    keyword,
    sort,
    compareIds,
    apiParams,
    updateQuery,
    clearFilters,
    toggleCompare,
  } = useProductListQuery();
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } =
    useQuery({
      queryKey: QUERY_KEYS.PRODUCT_LIST(apiParams),
      queryFn: () => catalogApi.getProducts(apiParams),
      select: (response) => response.data,
      placeholderData: keepPreviousData,
    });

  const filterProps = {
    filters,
    hasFilters: Boolean(keyword) || Object.values(filters).some(Boolean),
    isFetching,
    onApply: updateQuery,
    onClear: clearFilters,
  };

  const renderResults = () => {
    if (isPending) {
      return (
        <LoadingSkeleton
          variant="card"
          count={PRODUCTS_PER_PAGE}
          className={PRODUCT_GRID_CLASS}
        />
      );
    }
    if (error) {
      return (
        <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
      );
    }
    if (data.items.length === 0) {
      return (
        <EmptyState
          icon={Search}
          title="Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại."
          action={<Button onClick={clearFilters}>Xóa tất cả bộ lọc</Button>}
        />
      );
    }
    return (
      <>
        <ul
          aria-busy={isPlaceholderData}
          className={cn(PRODUCT_GRID_CLASS, isPlaceholderData && 'opacity-60')}
        >
          {data.items.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard
                product={product}
                actions={
                  <>
                    <WishlistButton
                      productId={product.id}
                      productName={product.name}
                    />
                    <span className="ml-auto">
                      <CompareToggle
                        productName={product.name}
                        isSelected={compareIds.includes(product.id)}
                        isFull={compareIds.length >= MAX_COMPARE}
                        onToggle={() => toggleCompare(product.id)}
                      />
                    </span>
                  </>
                }
              />
            </li>
          ))}
        </ul>
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          isLoading={isFetching}
          onPageChange={(page) => updateQuery({ page: String(page) })}
        />
      </>
    );
  };

  return (
    <>
      <div className="flex gap-6">
        <ProductFilterSidebar {...filterProps} />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <ProductListToolbar
            total={error ? undefined : data?.pagination.total}
            sort={sort}
            onSortChange={(value) => updateQuery({ sort: value })}
            filterTrigger={<ProductFilterSheet {...filterProps} />}
          />
          <ActiveFilterChips
            keyword={keyword}
            filters={filters}
            onRemove={(key) => updateQuery({ [key]: '' })}
          />
          {renderResults()}
        </div>
      </div>
      <CompareFloatingBar ids={compareIds} />
    </>
  );
}
