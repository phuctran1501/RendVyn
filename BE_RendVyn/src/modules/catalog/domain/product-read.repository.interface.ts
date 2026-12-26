import { ProductSort } from './catalog.constants';

/**
 * Token DI cho repository đọc sản phẩm công khai.
 */
export const PRODUCT_READ_REPOSITORY = Symbol('PRODUCT_READ_REPOSITORY');

export interface ShopSummaryView {
  id: string;
  name: string;
  slug: string;
}

export interface DimensionsView {
  widthCm: number;
  depthCm: number;
  heightCm: number;
}

export interface ProductSummaryView {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  minPriceVnd: number;
  maxPriceVnd: number;
  dimensionsCm: DimensionsView | null;
  isInStock: boolean;
  averageRating: number | null;
  reviewCount: number;
  shop: ShopSummaryView;
}

export interface ProductSearchFilter {
  page: number;
  limit: number;
  sort: ProductSort;
  q?: string;
  categoryId?: string;
  brandId?: string;
  shopSlug?: string;
  minPriceVnd?: number;
  maxPriceVnd?: number;
  maxWidthCm?: number;
  maxDepthCm?: number;
  maxHeightCm?: number;
  styleTag?: string;
}

export interface ProductSearchResult {
  items: ProductSummaryView[];
  total: number;
}

export interface CompareVariantView extends DimensionsView {
  color: string;
  material: string;
  priceVnd: number;
  availableStock: number;
}

export interface CompareProductView {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  averageRating: number | null;
  shop: ShopSummaryView;
  variants: CompareVariantView[];
}

export interface ProductMediaView {
  id: string;
  mediaType: string;
  url: string;
  sortOrder: number;
  variantId: string | null;
}

export interface ProductVariantView extends CompareVariantView {
  id: string;
  sku: string;
  status: string;
}

export interface ProductDetailView {
  id: string;
  name: string;
  slug: string;
  description: string;
  styleTags: string[];
  category: { id: string; name: string; slug: string };
  brand: { id: string; name: string; slug: string } | null;
  shop: ShopSummaryView;
  media: ProductMediaView[];
  variants: ProductVariantView[];
  averageRating: number | null;
  reviewCount: number;
}

/**
 * Port đọc sản phẩm công khai: chỉ trả sản phẩm `ACTIVE` của shop `APPROVED`
 * và biến thể `ACTIVE` (BR-CATALOG-03, BR-CATALOG-05, BR-CATALOG-07).
 */
export interface IProductReadRepository {
  search(filter: ProductSearchFilter): Promise<ProductSearchResult>;
  findForCompare(ids: string[]): Promise<CompareProductView[]>;
  findPublicBySlug(slug: string): Promise<ProductDetailView | null>;
}
