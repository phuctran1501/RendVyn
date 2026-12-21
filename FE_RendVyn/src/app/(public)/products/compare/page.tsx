import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CompareSkeleton } from '@/components/catalog/CompareSkeleton';
import { CompareView } from '@/components/catalog/CompareView';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'So sánh sản phẩm' };

export default function ProductComparePage() {
  return (
    <div className={cn(CONTAINER_CLASS, 'flex flex-1 flex-col gap-6 py-6')}>
      <h1 className="text-headline text-ink-strong">So sánh sản phẩm</h1>
      <Suspense fallback={<CompareSkeleton />}>
        <CompareView />
      </Suspense>
    </div>
  );
}
