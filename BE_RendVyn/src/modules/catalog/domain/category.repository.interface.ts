import { TransactionContext } from '../../../shared/application/unit-of-work.interface';

/**
 * Token DI cho repository danh mục.
 */
export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');

export interface CategoryRecord {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface CategoryLink {
  id: string;
  parentId: string | null;
}

export interface CreateCategoryInput {
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
}

export interface UpdateCategoryInput {
  name?: string;
  parentId?: string | null;
  isActive?: boolean;
}

/**
 * Port đọc/ghi bảng `Category`.
 */
export interface ICategoryRepository {
  list(includeInactive: boolean): Promise<CategoryRecord[]>;
  findById(id: string, tx?: TransactionContext): Promise<CategoryRecord | null>;
  existsBySlug(slug: string): Promise<boolean>;
  /** Danh sách cặp id/parentId để kiểm tra vòng lặp cha–con (bảng nhỏ). */
  listLinks(): Promise<CategoryLink[]>;
  create(input: CreateCategoryInput): Promise<CategoryRecord>;
  update(id: string, input: UpdateCategoryInput): Promise<CategoryRecord>;
  countChildren(id: string, tx?: TransactionContext): Promise<number>;
  countProducts(id: string, tx?: TransactionContext): Promise<number>;
  delete(id: string, tx?: TransactionContext): Promise<void>;
}
