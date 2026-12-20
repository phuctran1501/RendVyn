'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type {
  ProductFilterKey,
  ProductFilters,
} from '@/constants/product-filters';
import { useBrands, useCategories } from '@/hooks/useCatalogOptions';
import { useMotionPreset } from '@/hooks/useMotionPreset';
import { formatVnd } from '@/utils/format';

type ChipKey = ProductFilterKey | 'q';

interface ActiveFilterChipsProps {
  keyword: string;
  filters: ProductFilters;
  onRemove: (key: ChipKey) => void;
}

const formatPrice = (value: string) =>
  /^\d+$/.test(value) ? formatVnd(Number(value)) : value;

const nameOf = (list: { id: string; name: string }[] = [], id: string) =>
  list.find((item) => item.id === id)?.name ?? 'Đang chọn';

export function ActiveFilterChips({
  keyword,
  filters,
  onRemove,
}: ActiveFilterChipsProps) {
  const fade = useMotionPreset('fade');
  const { data: categories } = useCategories();
  const { data: brands } = useBrands();

  const labels: Record<ChipKey, (value: string) => string> = {
    q: (value) => `Từ khóa: ${value}`,
    categoryId: (value) => `Danh mục: ${nameOf(categories, value)}`,
    brandId: (value) => `Thương hiệu: ${nameOf(brands, value)}`,
    minPriceVnd: (value) => `Từ ${formatPrice(value)}`,
    maxPriceVnd: (value) => `Đến ${formatPrice(value)}`,
    maxWidthCm: (value) => `Rộng tối đa ${value} cm`,
    maxDepthCm: (value) => `Sâu tối đa ${value} cm`,
    maxHeightCm: (value) => `Cao tối đa ${value} cm`,
  };
  const chips = Object.entries({ q: keyword, ...filters }).filter(
    ([, value]) => value,
  ) as [ChipKey, string][];

  if (chips.length === 0) return null;

  return (
    <ul aria-label="Bộ lọc đang áp dụng" className="flex flex-wrap gap-2">
      <AnimatePresence initial={false}>
        {chips.map(([key, value]) => (
          <motion.li
            key={key}
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="max-w-full"
          >
            <button
              type="button"
              aria-label={`Bỏ lọc ${labels[key](value)}`}
              onClick={() => onRemove(key)}
              className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 text-label transition-colors duration-150 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
            >
              <span className="truncate">{labels[key](value)}</span>
              <X aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
