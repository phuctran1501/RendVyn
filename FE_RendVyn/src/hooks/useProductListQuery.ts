'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ProductListParams } from '@/api/catalogApi';
import {
  COMPARE_PARAM,
  DEFAULT_PRODUCT_SORT,
  PRODUCT_FILTER_KEYS,
  PRODUCT_SORT,
  PRODUCTS_PER_PAGE,
  type ProductFilters,
  type ProductSort,
} from '@/constants/product-filters';
import { parseCompareIds } from '@/utils/product';

type QueryChanges = Partial<
  Record<keyof ProductFilters | 'q' | 'sort' | 'page', string>
>;

const isProductSort = (value: string | null): value is ProductSort =>
  value !== null && Object.hasOwn(PRODUCT_SORT, value);

/** Bộ lọc, sắp xếp, trang và danh sách so sánh của /products đều nằm trên URL. */
export function useProductListQuery() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const filters = Object.fromEntries(
    PRODUCT_FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? '']),
  ) as ProductFilters;
  const keyword = searchParams.get('q')?.trim() ?? '';
  const sortParam = searchParams.get('sort');
  const sort = isProductSort(sortParam) ? sortParam : DEFAULT_PRODUCT_SORT;
  const compareIds = parseCompareIds(searchParams.get(COMPARE_PARAM));

  const apiParams: ProductListParams = {
    ...Object.fromEntries(
      Object.entries({ ...filters, q: keyword }).filter(([, value]) => value),
    ),
    sort,
    page: Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1),
    limit: PRODUCTS_PER_PAGE,
  };

  /** Giá trị rỗng là bỏ tham số. Đổi bộ lọc thì về trang 1. */
  const updateQuery = (changes: QueryChanges) => {
    const next = new URLSearchParams(searchParams);
    next.delete('page');
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    router.push(`${pathname}?${next}`);
  };

  const toggleCompare = (productId: string) => {
    const ids = compareIds.includes(productId)
      ? compareIds.filter((id) => id !== productId)
      : [...compareIds, productId];
    const next = new URLSearchParams(searchParams);
    if (ids.length) next.set(COMPARE_PARAM, ids.join(','));
    else next.delete(COMPARE_PARAM);
    // Chỉ đổi URL trên máy, không cần tải lại trang từ server.
    window.history.replaceState(null, '', `${pathname}?${next}`);
  };

  return {
    filters,
    keyword,
    sort,
    compareIds,
    apiParams,
    updateQuery,
    clearFilters: () =>
      updateQuery({
        q: '',
        ...Object.fromEntries(PRODUCT_FILTER_KEYS.map((key) => [key, ''])),
      }),
    toggleCompare,
  };
}
