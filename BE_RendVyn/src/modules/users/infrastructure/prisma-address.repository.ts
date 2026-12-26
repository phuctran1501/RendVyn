import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  AddressRecord,
  CreateAddressInput,
  IAddressRepository,
  UpdateAddressInput,
} from '../domain/address.repository.interface';

type PrismaExecutor = PrismaService | Prisma.TransactionClient;

const ADDRESS_SELECT = {
  id: true,
  userId: true,
  recipientName: true,
  phone: true,
  provinceCode: true,
  districtName: true,
  wardName: true,
  streetAddress: true,
  isDefault: true,
} satisfies Prisma.AddressSelect;

@Injectable()
export class PrismaAddressRepository implements IAddressRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: TransactionContext): PrismaExecutor {
    return tx ? (tx as unknown as Prisma.TransactionClient) : this.prisma;
  }

  async listByUserId(userId: string): Promise<AddressRecord[]> {
    return this.prisma.address.findMany({
      where: { userId },
      select: ADDRESS_SELECT,
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findById(
    id: string,
    tx?: TransactionContext,
  ): Promise<AddressRecord | null> {
    return this.getClient(tx).address.findUnique({
      where: { id },
      select: ADDRESS_SELECT,
    });
  }

  async countByUserId(
    userId: string,
    tx?: TransactionContext,
  ): Promise<number> {
    return this.getClient(tx).address.count({
      where: { userId },
    });
  }

  async clearDefaultForUser(
    userId: string,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  async create(
    input: CreateAddressInput,
    tx?: TransactionContext,
  ): Promise<AddressRecord> {
    return this.getClient(tx).address.create({
      data: {
        userId: input.userId,
        recipientName: input.recipientName,
        phone: input.phone,
        provinceCode: input.provinceCode,
        districtName: input.districtName,
        wardName: input.wardName,
        streetAddress: input.streetAddress,
        isDefault: input.isDefault,
      },
      select: ADDRESS_SELECT,
    });
  }

  async update(
    id: string,
    input: UpdateAddressInput,
    tx?: TransactionContext,
  ): Promise<AddressRecord> {
    return this.getClient(tx).address.update({
      where: { id },
      data: {
        ...(input.recipientName !== undefined
          ? { recipientName: input.recipientName }
          : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.provinceCode !== undefined
          ? { provinceCode: input.provinceCode }
          : {}),
        ...(input.districtName !== undefined
          ? { districtName: input.districtName }
          : {}),
        ...(input.wardName !== undefined ? { wardName: input.wardName } : {}),
        ...(input.streetAddress !== undefined
          ? { streetAddress: input.streetAddress }
          : {}),
        ...(input.isDefault !== undefined
          ? { isDefault: input.isDefault }
          : {}),
      },
      select: ADDRESS_SELECT,
    });
  }

  async delete(id: string, tx?: TransactionContext): Promise<void> {
    await this.getClient(tx).address.delete({ where: { id } });
  }

  async findLatestByUserId(
    userId: string,
    tx?: TransactionContext,
  ): Promise<AddressRecord | null> {
    return this.getClient(tx).address.findFirst({
      where: { userId },
      select: ADDRESS_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async setDefaultById(id: string, tx?: TransactionContext): Promise<void> {
    await this.getClient(tx).address.update({
      where: { id },
      data: { isDefault: true },
    });
  }
}
