import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse, Pagination } from '@/api/types';
import type { ProductVariantStatus } from '@/constants/enums';
import type { ProductSort } from '@/constants/product-filters';

export interface Category {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
}

export interface ShopSummary {
  id: string;
  name: string;
  slug: string;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  minPriceVnd: number;
  maxPriceVnd: number;
  dimensionsCm: { widthCm: number; depthCm: number; heightCm: number } | null;
  isInStock: boolean;
  averageRating: number | null;
  reviewCount: number;
  shop: ShopSummary;
}

export interface CompareVariant {
  color: string;
  material: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  priceVnd: number;
  availableStock: number;
}

export interface CompareProduct {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl?: string | null;
  averageRating: number | null;
  shop: ShopSummary;
  variants: CompareVariant[];
}

export interface ProductVariant extends CompareVariant {
  id: string;
  sku: string;
  status: ProductVariantStatus;
}

export interface ProductMedia {
  id: string;
  mediaType: 'IMAGE' | 'MODEL_3D';
  url: string;
  sortOrder: number;
  variantId: string | null;
}

export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  styleTags: string[];
  category: Pick<Category, 'id' | 'name' | 'slug'>;
  brand: Pick<Brand, 'id' | 'name' | 'slug'> | null;
  shop: ShopSummary;
  media: ProductMedia[];
  variants: ProductVariant[];
  averageRating: number | null;
  reviewCount: number;
}

/** Bộ lọc lấy từ URL nên để dạng chuỗi, BE tự đổi kiểu và kiểm tra. */
export interface ProductListParams {
  page?: number;
  limit?: number;
  sort?: ProductSort;
  q?: string;
  categoryId?: string;
  brandId?: string;
  minPriceVnd?: string;
  maxPriceVnd?: string;
  maxWidthCm?: string;
  maxDepthCm?: string;
  maxHeightCm?: string;
}

export interface ProductList {
  items: ProductSummary[];
  pagination: Pagination;
}

export const catalogApi = {
  // Contract cho phép trả { items } hoặc mảng, nơi dùng đọc qua toCategoryList.
  getCategories: () =>
    axiosClient.get<never, ApiResponse<Category[] | { items: Category[] }>>(
      '/categories',
    ),

  getBrands: () => axiosClient.get<never, ApiResponse<Brand[]>>('/brands'),

  getProducts: (params: ProductListParams) =>
    axiosClient.get<never, ApiResponse<ProductList>>('/products', { params }),

  compareProducts: (ids: string[]) =>
    axiosClient.get<never, ApiResponse<CompareProduct[]>>('/products/compare', {
      params: { ids: ids.join(',') },
    }),

  getProductBySlug: (slug: string) =>
    axiosClient.get<never, ApiResponse<ProductDetail>>(
      `/products/${encodeURIComponent(slug)}`,
    ),
};
