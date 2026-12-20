import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductListView } from '@/components/catalog/ProductListView';
import { PRODUCT_GRID_CLASS } from '@/components/catalog/styles';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { PRODUCTS_PER_PAGE } from '@/constants/product-filters';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Sản phẩm' };

export default function ProductsPage() {
  return (
    <div className={cn(CONTAINER_CLASS, 'flex flex-1 flex-col gap-4 py-6')}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-headline text-ink-strong">Sản phẩm</h1>
        {/* TODO: nối API POST /api/products/image-search ở P2. */}
        <Button variant="secondary" disabled>
          Tìm bằng ảnh (sắp có)
        </Button>
      </header>
      <Suspense
        fallback={
          <LoadingSkeleton
            variant="card"
            count={PRODUCTS_PER_PAGE}
            className={PRODUCT_GRID_CLASS}
          />
        }
      >
        <ProductListView />
      </Suspense>
    </div>
  );
}
