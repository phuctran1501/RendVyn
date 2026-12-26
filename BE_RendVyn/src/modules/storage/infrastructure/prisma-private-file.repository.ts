import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  CreatePrivateFileInput,
  IPrivateFileRepository,
  PrivateFileRecord,
} from '../domain/private-file.repository.interface';

/**
 * Triển khai lưu metadata bảng PrivateFile và kiểm tra quyền liên quan qua Prisma.
 */
@Injectable()
export class PrismaPrivateFileRepository implements IPrivateFileRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePrivateFileInput): Promise<PrivateFileRecord> {
    return this.prisma.privateFile.create({
      data: {
        ownerId: data.ownerId,
        resourceType: data.resourceType,
        resourceId: data.resourceId ?? null,
        storageKey: data.storageKey,
        mimeType: data.mimeType,
        sizeBytes: data.sizeBytes,
      },
    });
  }

  async findById(id: string): Promise<PrivateFileRecord | null> {
    return this.prisma.privateFile.findUnique({
      where: { id },
    });
  }

  async canAccessResource(
    file: PrivateFileRecord,
    userId: string,
  ): Promise<boolean> {
    switch (file.resourceType) {
      case 'SHOP_VERIFICATION': {
        const shop = await this.prisma.shop.findFirst({
          where: {
            ownerId: userId,
            OR: [
              ...(file.resourceId ? [{ id: file.resourceId }] : []),
              { verificationDocFileId: file.id },
            ],
          },
          select: { id: true },
        });
        return shop !== null;
      }

      case 'RETURN_EVIDENCE': {
        const returnRequest = await this.prisma.returnRequest.findFirst({
          where: {
            AND: [
              {
                OR: [
                  ...(file.resourceId ? [{ id: file.resourceId }] : []),
                  { evidenceFileIds: { has: file.id } },
                ],
              },
              {
                OR: [
                  { customerId: userId },
                  { order: { shop: { ownerId: userId } } },
                ],
              },
            ],
          },
          select: { id: true },
        });
        return returnRequest !== null;
      }

      case 'DISPUTE_EVIDENCE': {
        const dispute = await this.prisma.dispute.findFirst({
          where: {
            AND: [
              {
                OR: [
                  ...(file.resourceId ? [{ id: file.resourceId }] : []),
                  { evidences: { some: { fileIds: { has: file.id } } } },
                ],
              },
              {
                OR: [
                  { order: { customerId: userId } },
                  { order: { shop: { ownerId: userId } } },
                ],
              },
            ],
          },
          select: { id: true },
        });
        return dispute !== null;
      }

      case 'COD_REFUND_PROOF': {
        const refund = await this.prisma.refundRecord.findFirst({
          where: {
            AND: [
              {
                OR: [
                  ...(file.resourceId ? [{ id: file.resourceId }] : []),
                  { proofFileId: file.id },
                ],
              },
              {
                OR: [
                  { order: { customerId: userId } },
                  { order: { shop: { ownerId: userId } } },
                ],
              },
            ],
          },
          select: { id: true },
        });
        return refund !== null;
      }

      default:
        return false;
    }
  }
}
