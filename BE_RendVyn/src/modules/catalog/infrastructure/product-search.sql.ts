import { Prisma } from '@prisma/client';
import { ProductSearchFilter } from '../domain/product-read.repository.interface';
import { ProductSort } from '../domain/catalog.constants';

/**
 * Dựng câu SQL tìm kiếm sản phẩm công khai. Mọi giá trị người dùng đi qua
 * tham số bind của `Prisma.sql`, không ghép chuỗi (chống SQL injection).
 */

/** Khi có GIN index FTS, biểu thức trong index phải trùng đúng biểu thức này. */
const FTS_DOCUMENT = Prisma.sql`to_tsvector('simple', coalesce(p."name", '') || ' ' || coalesce(p."description", ''))`;

const SORT_SQL: Record<ProductSort, Prisma.Sql> = {
  newest: Prisma.sql`p."createdAt" DESC, p."id" ASC`,
  price_asc: Prisma.sql`price."minPrice" ASC, p."createdAt" DESC, p."id" ASC`,
  price_desc: Prisma.sql`price."minPrice" DESC, p."createdAt" DESC, p."id" ASC`,
  popular: Prisma.sql`COALESCE(rv."reviewCount", 0) DESC, rv."averageRating" DESC NULLS LAST, p."createdAt" DESC, p."id" ASC`,
};

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/**
 * Điều kiện WHERE chung cho truy vấn đếm và truy vấn trang.
 * Chỉ sản phẩm `ACTIVE`, shop `APPROVED`, có ít nhất 1 biến thể `ACTIVE`.
 */
export function buildProductWhere(filter: ProductSearchFilter): Prisma.Sql {
  const conditions: Prisma.Sql[] = [
    Prisma.sql`p."status" = 'ACTIVE'`,
    Prisma.sql`s."approvalStatus" = 'APPROVED'`,
    Prisma.sql`EXISTS (SELECT 1 FROM "ProductVariant" av WHERE av."productId" = p."id" AND av."status" = 'ACTIVE')`,
  ];

  if (filter.q) {
    const likePattern = `%${escapeLike(filter.q)}%`;
    // FTS cho từ khóa đầy đủ, ILIKE cho gõ thiếu.
    // TODO: thêm `OR ${filter.q} <% p."name"` (gõ sai nhẹ) khi Owner tạo migration pg_trgm + GIN index.
    conditions.push(Prisma.sql`(
      ${FTS_DOCUMENT} @@ plainto_tsquery('simple', ${filter.q})
      OR p."name" ILIKE ${likePattern}
    )`);
  }

  if (filter.categoryId) {
    // Lọc theo danh mục gồm cả danh mục con các cấp.
    conditions.push(Prisma.sql`p."categoryId" IN (
      WITH RECURSIVE tree AS (
        SELECT c."id" FROM "Category" c WHERE c."id" = ${filter.categoryId}::uuid
        UNION
        SELECT child."id" FROM "Category" child JOIN tree ON child."parentId" = tree."id"
      )
      SELECT tree."id" FROM tree
    )`);
  }

  if (filter.brandId) {
    conditions.push(Prisma.sql`p."brandId" = ${filter.brandId}::uuid`);
  }

  if (filter.shopSlug) {
    conditions.push(Prisma.sql`s."slug" = ${filter.shopSlug}`);
  }

  if (filter.styleTag) {
    conditions.push(Prisma.sql`${filter.styleTag} = ANY(p."styleTags")`);
  }

  // Giá và kích thước: sản phẩm khớp khi có ít nhất 1 biến thể ACTIVE thỏa mọi điều kiện.
  const variantConditions: Prisma.Sql[] = [];
  if (filter.minPriceVnd !== undefined) {
    variantConditions.push(Prisma.sql`fv."priceVnd" >= ${filter.minPriceVnd}`);
  }
  if (filter.maxPriceVnd !== undefined) {
    variantConditions.push(Prisma.sql`fv."priceVnd" <= ${filter.maxPriceVnd}`);
  }
  if (filter.maxWidthCm !== undefined) {
    variantConditions.push(Prisma.sql`fv."widthCm" <= ${filter.maxWidthCm}`);
  }
  if (filter.maxDepthCm !== undefined) {
    variantConditions.push(Prisma.sql`fv."depthCm" <= ${filter.maxDepthCm}`);
  }
  if (filter.maxHeightCm !== undefined) {
    variantConditions.push(Prisma.sql`fv."heightCm" <= ${filter.maxHeightCm}`);
  }
  if (variantConditions.length > 0) {
    conditions.push(Prisma.sql`EXISTS (
      SELECT 1 FROM "ProductVariant" fv
      WHERE fv."productId" = p."id" AND fv."status" = 'ACTIVE'
        AND ${Prisma.join(variantConditions, ' AND ')}
    )`);
  }

  return Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`;
}

export function buildProductCountQuery(where: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`
    SELECT COUNT(*)::int AS "total"
    FROM "Product" p
    JOIN "Shop" s ON s."id" = p."shopId"
    ${where}
  `;
}

/**
 * Một truy vấn lấy cả giá, tồn kho, ảnh đại diện, đánh giá cho cả trang (không N+1).
 * `isInStock` suy ra động: có biến thể ACTIVE với totalStock - reservedStock > 0 (BR-CATALOG-07).
 */
export function buildProductPageQuery(
  where: Prisma.Sql,
  filter: ProductSearchFilter,
): Prisma.Sql {
  const offset = (filter.page - 1) * filter.limit;
  return Prisma.sql`
    SELECT
      p."id", p."name", p."slug",
      s."id" AS "shopId", s."name" AS "shopName", s."slug" AS "shopSlug",
      price."minPrice", price."maxPrice", price."inStock",
      cheapest."widthCm", cheapest."depthCm", cheapest."heightCm",
      thumb."url" AS "thumbnailUrl",
      COALESCE(rv."reviewCount", 0) AS "reviewCount",
      rv."averageRating"
    FROM "Product" p
    JOIN "Shop" s ON s."id" = p."shopId"
    JOIN LATERAL (
      SELECT
        MIN(v."priceVnd") AS "minPrice",
        MAX(v."priceVnd") AS "maxPrice",
        BOOL_OR(v."totalStock" - v."reservedStock" > 0) AS "inStock"
      FROM "ProductVariant" v
      WHERE v."productId" = p."id" AND v."status" = 'ACTIVE'
    ) price ON TRUE
    LEFT JOIN LATERAL (
      SELECT v."widthCm", v."depthCm", v."heightCm"
      FROM "ProductVariant" v
      WHERE v."productId" = p."id" AND v."status" = 'ACTIVE'
      ORDER BY v."priceVnd" ASC, v."createdAt" ASC
      LIMIT 1
    ) cheapest ON TRUE
    LEFT JOIN LATERAL (
      SELECT m."url"
      FROM "ProductMedia" m
      WHERE m."productId" = p."id" AND m."mediaType" = 'IMAGE'
      ORDER BY m."sortOrder" ASC, m."createdAt" ASC
      LIMIT 1
    ) thumb ON TRUE
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*)::int AS "reviewCount",
        ROUND(AVG(r."rating")::numeric, 1)::float8 AS "averageRating"
      FROM "Review" r
      WHERE r."productId" = p."id" AND r."moderationStatus" = 'VISIBLE'
    ) rv ON TRUE
    ${where}
    ORDER BY ${SORT_SQL[filter.sort]}
    LIMIT ${filter.limit} OFFSET ${offset}
  `;
}

export interface ProductPageRow {
  id: string;
  name: string;
  slug: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
  minPrice: number;
  maxPrice: number;
  inStock: boolean | null;
  widthCm: number | null;
  depthCm: number | null;
  heightCm: number | null;
  thumbnailUrl: string | null;
  reviewCount: number;
  averageRating: number | null;
}
