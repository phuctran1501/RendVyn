import { TransactionContext } from '../../../shared/application/unit-of-work.interface';

/**
 * Token DI cho repository thương hiệu.
 */
export const BRAND_REPOSITORY = Symbol('BRAND_REPOSITORY');

export interface BrandRecord {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
}

export interface CreateBrandInput {
  name: string;
  slug: string;
  logoUrl: string | null;
}

export interface UpdateBrandInput {
  name?: string;
  logoUrl?: string | null;
}

/**
 * Port đọc/ghi bảng `Brand`.
 */
export interface IBrandRepository {
  list(): Promise<BrandRecord[]>;
  findById(id: string, tx?: TransactionContext): Promise<BrandRecord | null>;
  /** Có thương hiệu khác (khác `excludeId`) trùng tên (không phân biệt hoa thường) hoặc slug. */
  existsByNameOrSlug(
    name: string,
    slug: string | null,
    excludeId?: string,
  ): Promise<boolean>;
  create(input: CreateBrandInput): Promise<BrandRecord>;
  update(id: string, input: UpdateBrandInput): Promise<BrandRecord>;
  /** Khóa dòng thương hiệu tới hết transaction. Trả `false` khi không tồn tại. */
  lockForUpdate(id: string, tx: TransactionContext): Promise<boolean>;
  countProducts(id: string, tx?: TransactionContext): Promise<number>;
  delete(id: string, tx?: TransactionContext): Promise<void>;
}
