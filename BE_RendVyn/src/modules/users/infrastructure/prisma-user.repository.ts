import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  AdminUserItemRecord,
  IUserRepository,
  ListAdminUsersFilter,
  PaginatedResult,
  UpdateProfileInput,
  UserProfileRecord,
} from '../domain/user.repository.interface';

type PrismaExecutor = PrismaService | Prisma.TransactionClient;

/**
 * Select tường minh để tuyệt đối không bao giờ đọc/trả `passwordHash`.
 */
const USER_PROFILE_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  avatarUrl: true,
  roles: true,
  status: true,
  emailVerifiedAt: true,
} satisfies Prisma.UserSelect;

const ADMIN_USER_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  roles: true,
  status: true,
  emailVerifiedAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: TransactionContext): PrismaExecutor {
    return tx ? (tx as unknown as Prisma.TransactionClient) : this.prisma;
  }

  private mapProfile(user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
    roles: string[];
    status: string;
    emailVerifiedAt: Date | null;
  }): UserProfileRecord {
    return {
      ...user,
      roles: user.roles as Role[],
      status: user.status as UserStatus,
    };
  }

  async findProfileById(
    userId: string,
    tx?: TransactionContext,
  ): Promise<UserProfileRecord | null> {
    const user = await this.getClient(tx).user.findUnique({
      where: { id: userId },
      select: USER_PROFILE_SELECT,
    });
    return user ? this.mapProfile(user) : null;
  }

  async updateProfile(
    userId: string,
    input: UpdateProfileInput,
    tx?: TransactionContext,
  ): Promise<UserProfileRecord> {
    const user = await this.getClient(tx).user.update({
      where: { id: userId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.avatarUrl !== undefined
          ? { avatarUrl: input.avatarUrl }
          : {}),
      },
      select: USER_PROFILE_SELECT,
    });
    return this.mapProfile(user);
  }

  async listAdminUsers(
    filter: ListAdminUsersFilter,
  ): Promise<PaginatedResult<AdminUserItemRecord>> {
    const { page, limit, search, role, status } = filter;
    const where: Prisma.UserWhereInput = {
      ...(status ? { status } : {}),
      ...(role ? { roles: { has: role } } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search, mode: 'insensitive' } },
              { fullName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: ADMIN_USER_SELECT,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        ...row,
        roles: row.roles as Role[],
        status: row.status as UserStatus,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateStatus(
    userId: string,
    status: UserStatus,
    tx?: TransactionContext,
  ): Promise<UserProfileRecord> {
    const user = await this.getClient(tx).user.update({
      where: { id: userId },
      data: { status },
      select: USER_PROFILE_SELECT,
    });
    return this.mapProfile(user);
  }

  async revokeAllRefreshTokens(
    userId: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt },
    });
  }
}
