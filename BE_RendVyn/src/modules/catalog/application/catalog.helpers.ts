import { SlugInvalidError } from '../domain/catalog.errors';
import { CategoryLink } from '../domain/category.repository.interface';
import { toSlug } from '../domain/slug.helper';

/**
 * Lấy slug người dùng nhập, nếu không có thì sinh từ tên. Không sinh được thì 400.
 */
export function resolveSlug(name: string, slug?: string): string {
  const resolved = slug?.trim() || toSlug(name);
  if (!resolved) {
    throw new SlugInvalidError();
  }
  return resolved;
}

/**
 * Kiểm tra gán `newParentId` làm cha của `categoryId` có tạo vòng lặp không:
 * đi ngược từ `newParentId` lên gốc, gặp `categoryId` là có vòng.
 */
export function createsCategoryCycle(
  categoryId: string,
  newParentId: string,
  links: CategoryLink[],
): boolean {
  const parentOf = new Map(links.map((link) => [link.id, link.parentId]));
  const visited = new Set<string>();
  let current: string | null | undefined = newParentId;

  while (current) {
    if (current === categoryId) {
      return true;
    }
    if (visited.has(current)) {
      return true;
    }
    visited.add(current);
    current = parentOf.get(current);
  }
  return false;
}
