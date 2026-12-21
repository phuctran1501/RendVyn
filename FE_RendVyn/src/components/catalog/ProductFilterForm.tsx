'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { SlidersHorizontal, X } from 'lucide-react';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { NumberField } from '@/components/common/NumberField';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { ProductFilters } from '@/constants/product-filters';
import { useBrands, useCategories } from '@/hooks/useCatalogOptions';
import { sortCategoriesAsTree } from '@/utils/product';

const wholeNumber = z
  .string()
  .trim()
  .regex(/^\d*$/, 'Chỉ nhập số nguyên từ 0 trở lên.');

const filterSchema = z
  .object({
    categoryId: z.string(),
    brandId: z.string(),
    minPriceVnd: wholeNumber,
    maxPriceVnd: wholeNumber,
    maxWidthCm: wholeNumber,
    maxDepthCm: wholeNumber,
    maxHeightCm: wholeNumber,
  })
  .refine(
    ({ minPriceVnd, maxPriceVnd }) =>
      !minPriceVnd ||
      !maxPriceVnd ||
      Number(minPriceVnd) <= Number(maxPriceVnd),
    {
      path: ['minPriceVnd'],
      message: 'Giá tối thiểu không được lớn hơn giá tối đa.',
    },
  );

interface ProductFilterFormProps {
  filters: ProductFilters;
  hasFilters: boolean;
  isFetching: boolean;
  onApply: (filters: ProductFilters) => void;
  onClear: () => void;
}

export function ProductFilterForm({
  filters,
  hasFilters,
  isFetching,
  onApply,
  onClear,
}: ProductFilterFormProps) {
  const categoryFieldId = useId();
  const brandFieldId = useId();
  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFilters>({
    resolver: zodResolver(filterSchema),
    // values giữ form khớp URL khi người dùng bấm Back hoặc gỡ chip lọc.
    values: filters,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onApply)}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={categoryFieldId}>Danh mục</Label>
        {/* key: danh sách tải xong sau thì ô chọn mới nhận đúng giá trị từ URL. */}
        <Select
          key={`category-${categories.length}`}
          id={categoryFieldId}
          {...register('categoryId')}
        >
          <option value="">Tất cả danh mục</option>
          {sortCategoriesAsTree(categories).map(({ category, depth }) => (
            <option key={category.id} value={category.id}>
              {`${'– '.repeat(depth)}${category.name}`}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={brandFieldId}>Thương hiệu</Label>
        <Select
          key={`brand-${brands.length}`}
          id={brandFieldId}
          {...register('brandId')}
        >
          <option value="">Tất cả thương hiệu</option>
          {brands.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-semibold">Khoảng giá (đ)</legend>
        <NumberField
          label="Giá từ"
          error={errors.minPriceVnd?.message}
          {...register('minPriceVnd')}
        />
        <NumberField
          label="Giá đến"
          error={errors.maxPriceVnd?.message}
          {...register('maxPriceVnd')}
        />
      </fieldset>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-semibold">Kích thước tối đa (cm)</legend>
        <NumberField
          label="Rộng"
          error={errors.maxWidthCm?.message}
          {...register('maxWidthCm')}
        />
        <NumberField
          label="Sâu"
          error={errors.maxDepthCm?.message}
          {...register('maxDepthCm')}
        />
        <NumberField
          label="Cao"
          error={errors.maxHeightCm?.message}
          {...register('maxHeightCm')}
        />
      </fieldset>
      <Button type="submit" className="px-4" isLoading={isFetching}>
        {!isFetching && <SlidersHorizontal aria-hidden strokeWidth={1.5} />}
        Áp dụng bộ lọc
      </Button>
      {hasFilters && (
        <Button variant="secondary" onClick={onClear}>
          <X aria-hidden strokeWidth={1.5} />
          Xóa bộ lọc
        </Button>
      )}
    </form>
  );
}
