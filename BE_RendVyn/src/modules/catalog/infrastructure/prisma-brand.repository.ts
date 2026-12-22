import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  BrandRecord,
  CreateBrandInput,
  IBrandRepository,
  UpdateBrandInput,
} from '../domain/brand.repository.interface';

type PrismaExecutor = PrismaService | Prisma.TransactionClient;

const BRAND_SELECT = {
  id: true,
  name: true,
  slug: true,
  logoUrl: true,
} as const;

/**
 * Triển khai IBrandRepository bằng Prisma.
 */
@Injectable()
export class PrismaBrandRepository implements IBrandRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: TransactionContext): PrismaExecutor {
    return tx ? (tx as unknown as Prisma.TransactionClient) : this.prisma;
  }

  list(): Promise<BrandRecord[]> {
    return this.prisma.brand.findMany({
      select: BRAND_SELECT,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
  }

  findById(id: string, tx?: TransactionContext): Promise<BrandRecord | null> {
    return this.getClient(tx).brand.findUnique({
      where: { id },
      select: BRAND_SELECT,
    });
  }

  async existsByNameOrSlug(
    name: string,
    slug: string | null,
    excludeId?: string,
  ): Promise<boolean> {
    const conditions: Prisma.BrandWhereInput[] = [
      { name: { equals: name, mode: 'insensitive' } },
    ];
    if (slug) {
      conditions.push({ slug });
    }
    const found = await this.prisma.brand.findFirst({
      where: {
        OR: conditions,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });
    return found !== null;
  }

  create(input: CreateBrandInput): Promise<BrandRecord> {
    return this.prisma.brand.create({ data: input, select: BRAND_SELECT });
  }

  update(id: string, input: UpdateBrandInput): Promise<BrandRecord> {
    return this.prisma.brand.update({
      where: { id },
      data: input,
      select: BRAND_SELECT,
    });
  }

  async lockForUpdate(id: string, tx: TransactionContext): Promise<boolean> {
    const rows = await this.getClient(tx).$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Brand" WHERE "id" = ${id}::uuid FOR UPDATE
    `;
    return rows.length > 0;
  }

  countProducts(id: string, tx?: TransactionContext): Promise<number> {
    return this.getClient(tx).product.count({ where: { brandId: id } });
  }

  async delete(id: string, tx?: TransactionContext): Promise<void> {
    await this.getClient(tx).brand.delete({ where: { id } });
  }
}
