import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { PRODUCT_MEDIA_TYPES } from '../domain/catalog.constants';
import {
  CompareProductView,
  CompareVariantView,
  IProductReadRepository,
  ProductDetailView,
  ProductSearchFilter,
  ProductSearchResult,
} from '../domain/product-read.repository.interface';
import {
  buildProductCountQuery,
  buildProductPageQuery,
  buildProductWhere,
  ProductPageRow,
} from './product-search.sql';

/** Điều kiện hiển thị công khai: sản phẩm ACTIVE của shop APPROVED (BR-CATALOG-05). */
const PUBLIC_PRODUCT_WHERE = {
  status: 'ACTIVE',
  shop: { approvalStatus: 'APPROVED' },
} satisfies Prisma.ProductWhereInput;

const ACTIVE_VARIANTS = {
  where: { status: 'ACTIVE' },
  orderBy: [{ priceVnd: 'asc' }, { createdAt: 'asc' }],
} satisfies Prisma.Product$variantsArgs;

const SHOP_SUMMARY_SELECT = { id: true, name: true, slug: true } as const;

interface RatingSummary {
  averageRating: number | null;
  reviewCount: number;
}

function roundRating(value: number | null): number | null {
  return value === null ? null : Math.round(value * 10) / 10;
}

/** BR-INV-01: availableStock = totalStock - reservedStock, không âm. */
function toAvailableStock(totalStock: number, reservedStock: number): number {
  return Math.max(0, totalStock - reservedStock);
}

/**
 * Triển khai IProductReadRepository: FTS + ILIKE bằng `$queryRaw` có bind tham số,
 * so sánh và chi tiết bằng Prisma Client.
 */
@Injectable()
export class PrismaProductReadRepository implements IProductReadRepository {
  constructor(private readonly prisma: PrismaService) {}

  async search(filter: ProductSearchFilter): Promise<ProductSearchResult> {
    const where = buildProductWhere(filter);
    const [countRows, rows] = await Promise.all([
      this.prisma.$queryRaw<{ total: number }[]>(buildProductCountQuery(where)),
      this.prisma.$queryRaw<ProductPageRow[]>(
        buildProductPageQuery(where, filter),
      ),
    ]);

    return {
      total: countRows[0]?.total ?? 0,
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        thumbnailUrl: row.thumbnailUrl,
        minPriceVnd: row.minPrice,
        maxPriceVnd: row.maxPrice,
        dimensionsCm:
          row.widthCm !== null && row.depthCm !== null && row.heightCm !== null
            ? {
                widthCm: row.widthCm,
                depthCm: row.depthCm,
                heightCm: row.heightCm,
              }
            : null,
        isInStock: row.inStock === true,
        averageRating: row.averageRating,
        reviewCount: row.reviewCount,
        shop: { id: row.shopId, name: row.shopName, slug: row.shopSlug },
      })),
    };
  }

  async findForCompare(rawIds: string[]): Promise<CompareProductView[]> {
    // PostgreSQL trả UUID chữ thường, chuẩn hóa để tra Map không lệch hoa thường.
    const ids = [...new Set(rawIds.map((id) => id.toLowerCase()))];
    const products = await this.prisma.product.findMany({
      where: { ...PUBLIC_PRODUCT_WHERE, id: { in: ids } },
      select: {
        id: true,
        name: true,
        slug: true,
        shop: { select: SHOP_SUMMARY_SELECT },
        variants: {
          ...ACTIVE_VARIANTS,
          select: {
            color: true,
            material: true,
            widthCm: true,
            depthCm: true,
            heightCm: true,
            priceVnd: true,
            totalStock: true,
            reservedStock: true,
          },
        },
        media: {
          where: { mediaType: PRODUCT_MEDIA_TYPES.IMAGE },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          take: 1,
          select: { url: true },
        },
      },
    });

    const ratings = await this.getRatings(products.map((p) => p.id));
    const byId = new Map(products.map((p) => [p.id, p]));

    // Giữ đúng thứ tự người dùng truyền vào `ids`.
    return ids.flatMap((id) => {
      const product = byId.get(id);
      if (!product) {
        return [];
      }
      const variants: CompareVariantView[] = product.variants.map((v) => ({
        color: v.color,
        material: v.material,
        widthCm: v.widthCm,
        depthCm: v.depthCm,
        heightCm: v.heightCm,
        priceVnd: v.priceVnd,
        availableStock: toAvailableStock(v.totalStock, v.reservedStock),
      }));
      return [
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          thumbnailUrl: product.media[0]?.url ?? null,
          averageRating: ratings.get(id)?.averageRating ?? null,
          shop: product.shop,
          variants,
        },
      ];
    });
  }

  async findPublicBySlug(slug: string): Promise<ProductDetailView | null> {
    const product = await this.prisma.product.findFirst({
      where: { ...PUBLIC_PRODUCT_WHERE, slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        styleTags: true,
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        shop: { select: SHOP_SUMMARY_SELECT },
        media: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          select: {
            id: true,
            mediaType: true,
            url: true,
            sortOrder: true,
            variantId: true,
          },
        },
        variants: {
          ...ACTIVE_VARIANTS,
          select: {
            id: true,
            sku: true,
            color: true,
            material: true,
            widthCm: true,
            depthCm: true,
            heightCm: true,
            priceVnd: true,
            totalStock: true,
            reservedStock: true,
            status: true,
          },
        },
      },
    });

    if (!product) {
      return null;
    }

    const rating = (await this.getRatings([product.id])).get(product.id);

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      styleTags: product.styleTags,
      category: product.category,
      brand: product.brand,
      shop: product.shop,
      media: product.media,
      variants: product.variants.map(
        ({ totalStock, reservedStock, ...variant }) => ({
          ...variant,
          availableStock: toAvailableStock(totalStock, reservedStock),
        }),
      ),
      averageRating: rating?.averageRating ?? null,
      reviewCount: rating?.reviewCount ?? 0,
    };
  }

  /** Gộp điểm đánh giá `VISIBLE` của nhiều sản phẩm trong 1 truy vấn. */
  private async getRatings(
    productIds: string[],
  ): Promise<Map<string, RatingSummary>> {
    if (productIds.length === 0) {
      return new Map();
    }
    const groups = await this.prisma.review.groupBy({
      by: ['productId'],
      where: { productId: { in: productIds }, moderationStatus: 'VISIBLE' },
      _avg: { rating: true },
      _count: { _all: true },
    });
    return new Map(
      groups.map((group) => [
        group.productId,
        {
          averageRating: roundRating(group._avg.rating),
          reviewCount: group._count._all,
        },
      ]),
    );
  }
}
