import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductDetailSkeleton } from '@/components/catalog/ProductDetailSkeleton';
import { ProductDetailView } from '@/components/catalog/ProductDetailView';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Chi tiết sản phẩm' };

type ProductDetailPageProps = Pick<PageProps<'/products/[slug]'>, 'params'>;

async function ProductDetail({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  return <ProductDetailView slug={decodeURIComponent(slug)} />;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  return (
    <div className={cn(CONTAINER_CLASS, 'flex flex-1 flex-col gap-8 pt-6')}>
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}
