import { useId, type ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import {
  PRODUCT_SORT,
  UNSUPPORTED_SORT_LABEL,
  type ProductSort,
} from '@/constants/product-filters';

interface ProductListToolbarProps {
  total: number | undefined;
  sort: ProductSort;
  onSortChange: (sort: string) => void;
  /** Nút mở bộ lọc trên màn hẹp. */
  filterTrigger: ReactNode;
}

export function ProductListToolbar({
  total,
  sort,
  onSortChange,
  filterTrigger,
}: ProductListToolbarProps) {
  const sortId = useId();

  return (
    <div className="flex flex-wrap items-center gap-3">
      {filterTrigger}
      <p role="status" className="text-muted">
        {total !== undefined && `${total.toLocaleString('vi-VN')} sản phẩm`}
      </p>
      <div className="flex w-full items-center gap-3 sm:ml-auto sm:w-auto">
        <Label htmlFor={sortId} className="shrink-0">
          Sắp xếp
        </Label>
        <Select
          id={sortId}
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
        >
          {Object.entries(PRODUCT_SORT).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          <option disabled>{UNSUPPORTED_SORT_LABEL}</option>
        </Select>
      </div>
    </div>
  );
}
