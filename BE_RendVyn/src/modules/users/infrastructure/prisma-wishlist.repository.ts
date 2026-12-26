import { Injectable } from '@nestjs/common';
import {
  ProductStatus as PrismaProductStatus,
  ProductVariantStatus as PrismaVariantStatus,
} from '@prisma/client';
import { ProductStatus } from '../../../shared/domain/product-status.enum';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../domain/user.repository.interface';
import {
  CreatedWishlistItem,
  IWishlistRepository,
  WishlistItemView,
} from '../domain/wishlist.repository.interface';

const IMAGE_MEDIA_TYPE = 'IMAGE';

@Injectable()
export class PrismaWishlistRepository implements IWishlistRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Join đầy đủ product, shop, ảnh đại diện đầu tiên và biến thể ACTIVE trong 1 truy vấn
   * (tránh N+1, chỉ select các trường công khai không nhạy cảm).
   */
  async listByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<WishlistItemView>> {
    const [rows, total] = await Promise.all([
      this.prisma.wishlistItem.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          productId: true,
          createdAt: true,
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              status: true,
              shop: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
              media: {
                where: { mediaType: IMAGE_MEDIA_TYPE },
                orderBy: { sortOrder: 'asc' },
                take: 1,
                select: { url: true },
              },
              variants: {
                where: { status: PrismaVariantStatus.ACTIVE },
                select: {
                  priceVnd: true,
                  totalStock: true,
                  reservedStock: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.wishlistItem.count({ where: { userId } }),
    ]);

    const items: WishlistItemView[] = rows.map((row) => {
      const activeVariants = row.product.variants;
      const minPriceVnd =
        activeVariants.length > 0
          ? Math.min(...activeVariants.map((variant) => variant.priceVnd))
          : null;
      const isInStock =
        row.product.status === PrismaProductStatus.ACTIVE &&
        activeVariants.some(
          (variant) => variant.totalStock - variant.reservedStock > 0,
        );

      return {
        id: row.id,
        productId: row.productId,
        createdAt: row.createdAt,
        product: {
          id: row.product.id,
          name: row.product.name,
          slug: row.product.slug,
          thumbnailUrl: row.product.media[0]?.url ?? null,
          minPriceVnd,
          isInStock,
          status: row.product.status as ProductStatus,
          shop: row.product.shop,
        },
      };
    });

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async isProductActive(productId: string): Promise<boolean> {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, status: PrismaProductStatus.ACTIVE },
      select: { id: true },
    });
    return product !== null;
  }

  async exists(userId: string, productId: string): Promise<boolean> {
    const existing = await this.prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
      select: { id: true },
    });
    return existing !== null;
  }

  async create(
    userId: string,
    productId: string,
  ): Promise<CreatedWishlistItem> {
    return this.prisma.wishlistItem.create({
      data: { userId, productId },
      select: { id: true, productId: true },
    });
  }

  async deleteByUserAndProduct(
    userId: string,
    productId: string,
  ): Promise<boolean> {
    const result = await this.prisma.wishlistItem.deleteMany({
      where: { userId, productId },
    });
    return result.count > 0;
  }
}
