'use client';

import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@/api/catalogApi';
import { QUERY_KEYS } from '@/constants/query-keys';
import { toCategoryList } from '@/utils/product';

export function useCategories() {
  return useQuery({
    queryKey: QUERY_KEYS.CATEGORIES,
    queryFn: catalogApi.getCategories,
    select: (response) => toCategoryList(response.data),
  });
}

export function useBrands() {
  return useQuery({
    queryKey: QUERY_KEYS.BRANDS,
    queryFn: catalogApi.getBrands,
    select: (response) => response.data,
  });
}
