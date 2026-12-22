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

  listLinks(): Promise<CategoryLink[]> {
    return this.prisma.category.findMany({
      select: { id: true, parentId: true },
    });
  }

  create(input: CreateCategoryInput): Promise<CategoryRecord> {
    return this.prisma.category.create({
      data: input,
      select: CATEGORY_SELECT,
    });
  }

  update(id: string, input: UpdateCategoryInput): Promise<CategoryRecord> {
    return this.prisma.category.update({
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
