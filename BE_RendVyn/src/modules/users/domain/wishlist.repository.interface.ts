import { ProductStatus } from '../../../shared/domain/product-status.enum';
import { PaginatedResult } from './user.repository.interface';

/**
 * Token DI cho repository danh sách yêu thích (wishlist).
 */
export const WISHLIST_REPOSITORY = Symbol('WISHLIST_REPOSITORY');

export interface WishlistShopSummary {
  id: string;
  name: string;
  slug: string;
}

export interface WishlistProductSummary {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  minPriceVnd: number | null;
  isInStock: boolean;
  status: ProductStatus;
  shop: WishlistShopSummary;
}

export interface WishlistItemView {
  id: string;
  productId: string;
  createdAt: Date;
  product: WishlistProductSummary;
}

export interface CreatedWishlistItem {
  id: string;
  productId: string;
}

/**
 * Port truy cập dữ liệu wishlist (thuần TS, không phụ thuộc Prisma).
 */
export interface IWishlistRepository {
  listByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<WishlistItemView>>;
  isProductActive(productId: string): Promise<boolean>;
  exists(userId: string, productId: string): Promise<boolean>;
  create(userId: string, productId: string): Promise<CreatedWishlistItem>;
  deleteByUserAndProduct(userId: string, productId: string): Promise<boolean>;
}
