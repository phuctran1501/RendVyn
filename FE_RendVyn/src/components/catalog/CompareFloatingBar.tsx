'use client';

import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ABOVE_BOTTOM_NAV_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { MAX_COMPARE, MIN_COMPARE } from '@/constants/product-filters';
import { cn } from '@/lib/utils';
import { buildCompareUrl } from '@/utils/product';

export function CompareFloatingBar({ ids }: { ids: string[] }) {
  const router = useRouter();
  if (ids.length === 0) return null;

  return (
    <section
      aria-label="Sản phẩm đang chọn để so sánh"
      className={cn(
        ABOVE_BOTTOM_NAV_CLASS,
        'flex w-full items-center justify-between gap-3 self-center rounded-card border border-line bg-white py-2 pr-2 pl-4 shadow-raised md:max-w-md',
      )}
    >
      <p aria-live="polite" className="text-label">
        Đã chọn {ids.length}/{MAX_COMPARE} sản phẩm
      </p>
      <Button
        className="shrink-0 px-4"
        disabled={ids.length < MIN_COMPARE}
        onClick={() => router.push(buildCompareUrl(ids))}
      >
        So sánh ngay
        <ArrowRight aria-hidden strokeWidth={1.5} />
      </Button>
    </section>
  );
}
