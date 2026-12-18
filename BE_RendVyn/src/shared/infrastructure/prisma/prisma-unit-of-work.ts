import { Injectable } from '@nestjs/common';
import {
  IUnitOfWork,
  TransactionContext,
} from '../../application/unit-of-work.interface';
import { PrismaService } from './prisma.service';

/**
 * Triển khai IUnitOfWork bằng prisma.$transaction ở tầng Infrastructure.
 */
@Injectable()
export class PrismaUnitOfWork implements IUnitOfWork {
  constructor(private readonly prisma: PrismaService) {}

  runInTransaction<T>(
    work: (tx: TransactionContext) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) =>
      work(tx as unknown as TransactionContext),
    );
  }
}
