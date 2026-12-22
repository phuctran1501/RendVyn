import { CATALOG_LIMITS } from './catalog.constants';

/**
 * Sinh slug tiếng Việt không dấu: "Sofa & Ghế Đôn" -> "sofa-ghe-don".
 * Trả chuỗi rỗng khi tên không còn ký tự chữ hoặc số nào.
 */
export function toSlug(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, CATALOG_LIMITS.SLUG_MAX_LENGTH)
    .replace(/-+$/g, '');
}
