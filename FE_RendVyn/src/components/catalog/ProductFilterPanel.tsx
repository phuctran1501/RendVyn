'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { ProductFilterForm } from '@/components/catalog/ProductFilterForm';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

type ProductFilterPanelProps = ComponentProps<typeof ProductFilterForm>;

export function ProductFilterSidebar(props: ProductFilterPanelProps) {
  return (
    <aside
      aria-label="Bộ lọc sản phẩm"
      className="hidden w-64 shrink-0 self-start rounded-card border border-line bg-white p-4 xl:block"
    >
      <ProductFilterForm {...props} />
    </aside>
  );
}

/** Dưới 1280px bộ lọc nằm trong bảng trượt. */
export function ProductFilterSheet({
  onApply,
  onClear,
  ...props
}: ProductFilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" className="px-4 xl:hidden">
          <SlidersHorizontal aria-hidden strokeWidth={1.5} />
          Bộ lọc
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Bộ lọc</SheetTitle>
          <SheetDescription className="sr-only">
            Lọc sản phẩm theo danh mục, thương hiệu, giá và kích thước
          </SheetDescription>
        </SheetHeader>
        <ProductFilterForm
          {...props}
          onApply={(filters) => {
            setIsOpen(false);
            onApply(filters);
          }}
          onClear={() => {
            setIsOpen(false);
            onClear();
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
