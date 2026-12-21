'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { useId, useState } from 'react';
import { catalogApi } from '@/api/catalogApi';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { MediaImage } from '@/components/common/MediaImage';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MAX_COMPARE, MAX_KEYWORD_LENGTH } from '@/constants/product-filters';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { formatPriceFrom } from '@/utils/product';

const RESULT_LIMIT = 10;

interface AddCompareDialogProps {
  selectedIds: string[];
  onAdd: (productId: string) => void;
}

function ProductPicker({ selectedIds, onAdd }: AddCompareDialogProps) {
  const inputId = useId();
  const [value, setValue] = useState('');
  const keyword = useDebouncedValue(value.trim());
  const params = { limit: RESULT_LIMIT, ...(keyword && { q: keyword }) };
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: QUERY_KEYS.PRODUCT_LIST(params),
    queryFn: () => catalogApi.getProducts(params),
    select: (response) =>
      response.data.items.filter(({ id }) => !selectedIds.includes(id)),
    placeholderData: keepPreviousData,
  });

  const renderResults = () => {
    if (isPending) return <LoadingSkeleton count={3} />;
    if (error) {
      return (
        <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
      );
    }
    if (data.length === 0) {
      return <EmptyState icon={Search} title="Không tìm thấy sản phẩm." />;
    }
    return (
      <ul className="flex flex-col">
        {data.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              onClick={() => onAdd(product.id)}
              className="flex w-full cursor-pointer items-center gap-3 rounded-control p-2 text-left transition-colors duration-150 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
            >
              <MediaImage
                src={product.thumbnailUrl}
                alt=""
                className="size-14 shrink-0 rounded-control"
              />
              <span className="min-w-0">
                <span className="line-clamp-2 break-words">{product.name}</span>
                <span className="text-label text-primary">
                  {formatPriceFrom(product)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={inputId}>Tên sản phẩm</Label>
        <Input
          id={inputId}
          type="search"
          maxLength={MAX_KEYWORD_LENGTH}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      {renderResults()}
    </div>
  );
}

export function AddCompareDialog({
  selectedIds,
  onAdd,
}: AddCompareDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="secondary"
          disabled={selectedIds.length >= MAX_COMPARE}
        >
          <Plus aria-hidden strokeWidth={1.5} />
          Thêm sản phẩm so sánh
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm sản phẩm so sánh</DialogTitle>
          <DialogDescription>
            Chọn tối đa {MAX_COMPARE} sản phẩm.
          </DialogDescription>
        </DialogHeader>
        <ProductPicker
          selectedIds={selectedIds}
          onAdd={(productId) => {
            setIsOpen(false);
            onAdd(productId);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
