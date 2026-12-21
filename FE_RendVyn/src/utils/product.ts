import type {
  Category,
  CompareVariant,
  ProductSummary,
  ProductVariant,
} from '@/api/catalogApi';
import { COMPARE_PARAM } from '@/constants/product-filters';
import { ROUTES } from '@/constants/routes';
import { formatVnd } from '@/utils/format';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: string) => UUID_PATTERN.test(value);

export function parseCompareIds(value: string | null) {
  return [...new Set((value ?? '').split(',').filter(Boolean))];
}

function withCompareIds(path: string, ids: string[]) {
  // Dấu phẩy để nguyên cho URL dễ đọc, mã hóa từng id.
  return ids.length
    ? `${path}?${COMPARE_PARAM}=${ids.map(encodeURIComponent).join(',')}`
    : path;
}

export const buildCompareUrl = (ids: string[]) =>
  withCompareIds(ROUTES.PRODUCT_COMPARE, ids);

/** Về danh sách để chọn thêm mà không mất các sản phẩm đã chọn. */
export const buildPickProductsUrl = (ids: string[]) =>
  withCompareIds(ROUTES.PRODUCTS, ids);

export function toCategoryList(data: Category[] | { items: Category[] }) {
  return Array.isArray(data) ? data : data.items;
}

/** Danh mục gốc rồi tới danh mục con của nó. */
export function sortCategoriesAsTree(categories: Category[]) {
  const ids = new Set(categories.map(({ id }) => id));
  const result: { category: Category; depth: number }[] = [];
  const append = (parentId: string | null, depth: number) => {
    categories
      .filter((category) =>
        parentId === null
          ? !category.parentId || !ids.has(category.parentId)
          : category.parentId === parentId,
      )
      .forEach((category) => {
        result.push({ category, depth });
        append(category.id, depth + 1);
      });
  };
  append(null, 0);
  return result;
}

export function formatPriceFrom({
  minPriceVnd,
  maxPriceVnd,
}: Pick<ProductSummary, 'minPriceVnd' | 'maxPriceVnd'>) {
  const price = formatVnd(minPriceVnd);
  return minPriceVnd === maxPriceVnd ? price : `Từ ${price}`;
}

export function formatRating(rating: number) {
  return `${rating.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}/5`;
}

export function getVariantLabel({
  color,
  material,
}: Pick<CompareVariant, 'color' | 'material'>) {
  return [color, material].filter(Boolean).join(', ');
}

export function isVariantBuyable(
  variant: CompareVariant & Partial<Pick<ProductVariant, 'status'>>,
) {
  return (
    variant.availableStock > 0 && (variant.status ?? 'ACTIVE') === 'ACTIVE'
  );
}

export function isSameVariant(a: CompareVariant, b: CompareVariant) {
  return (
    a.color === b.color &&
    a.material === b.material &&
    a.widthCm === b.widthCm &&
    a.depthCm === b.depthCm &&
    a.heightCm === b.heightCm
  );
}
