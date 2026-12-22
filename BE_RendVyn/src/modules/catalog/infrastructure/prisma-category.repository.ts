import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  CategoryLink,
  CategoryRecord,
  CreateCategoryInput,
  ICategoryRepository,
  UpdateCategoryInput,
} from '../domain/category.repository.interface';

type PrismaExecutor = PrismaService | Prisma.TransactionClient;

const CATEGORY_HIERARCHY_LOCK_KEY = 'catalog:category-hierarchy';

const CATEGORY_SELECT = {
  id: true,
  parentId: true,
  name: true,
  slug: true,
  isActive: true,
} as const;

/**
 * Triển khai ICategoryRepository bằng Prisma.
 */
@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: TransactionContext): PrismaExecutor {
    return tx ? (tx as unknown as Prisma.TransactionClient) : this.prisma;
  }

  list(includeInactive: boolean): Promise<CategoryRecord[]> {
    return this.prisma.category.findMany({
      where: includeInactive ? undefined : { isActive: true },
      select: CATEGORY_SELECT,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
  }

  findById(
    id: string,
    tx?: TransactionContext,
  ): Promise<CategoryRecord | null> {
    return this.getClient(tx).category.findUnique({
      where: { id },
      select: CATEGORY_SELECT,
    });
  }

  async existsBySlug(slug: string): Promise<boolean> {
    const found = await this.prisma.category.findUnique({
      where: { slug },
      select: { id: true },
    });
    return found !== null;
  }

  listLinks(tx?: TransactionContext): Promise<CategoryLink[]> {
    return this.getClient(tx).category.findMany({
      select: { id: true, parentId: true },
    });
  }

  async lockHierarchy(tx: TransactionContext): Promise<void> {
    // Advisory lock theo transaction, tự nhả khi commit hoặc rollback.
    await this.getClient(tx).$queryRaw`
      SELECT 1 AS "locked" FROM pg_advisory_xact_lock(hashtext(${CATEGORY_HIERARCHY_LOCK_KEY}))
    `;
  }

  async lockForUpdate(id: string, tx: TransactionContext): Promise<boolean> {
    const rows = await this.getClient(tx).$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Category" WHERE "id" = ${id}::uuid FOR UPDATE
    `;
    return rows.length > 0;
  }

  create(input: CreateCategoryInput): Promise<CategoryRecord> {
    return this.prisma.category.create({
      data: input,
      select: CATEGORY_SELECT,
    });
  }

  update(
    id: string,
    input: UpdateCategoryInput,
    tx?: TransactionContext,
  ): Promise<CategoryRecord> {
    return this.getClient(tx).category.update({
      where: { id },
      data: input,
      select: CATEGORY_SELECT,
    });
  }

  countChildren(id: string, tx?: TransactionContext): Promise<number> {
    return this.getClient(tx).category.count({ where: { parentId: id } });
  }

  countProducts(id: string, tx?: TransactionContext): Promise<number> {
    return this.getClient(tx).product.count({ where: { categoryId: id } });
  }

  async delete(id: string, tx?: TransactionContext): Promise<void> {
    await this.getClient(tx).category.delete({ where: { id } });
  }
}
