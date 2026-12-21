import { Injectable } from '@nestjs/common';
import { Prisma, UserStatus as PrismaUserStatus } from '@prisma/client';
import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { OtpPurpose } from '../../../shared/domain/otp-purpose.enum';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  AuthUserRecord,
  CreateOtpInput,
  CreateRefreshTokenInput,
  CreateUserInput,
  IAuthRepository,
  OtpCodeRecord,
  RefreshTokenRecord,
} from '../domain/auth.repository.interface';

type PrismaExecutor = PrismaService | Prisma.TransactionClient;

/**
 * Triển khai IAuthRepository bằng Prisma, hỗ trợ tái sử dụng TransactionContext.
 */
@Injectable()
export class PrismaAuthRepository implements IAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: TransactionContext): PrismaExecutor {
    return tx ? (tx as unknown as Prisma.TransactionClient) : this.prisma;
  }

  private mapUser(user: {
    id: string;
    email: string;
    passwordHash: string;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
    roles: string[];
    status: PrismaUserStatus;
    emailVerifiedAt: Date | null;
  }): AuthUserRecord {
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      fullName: user.fullName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      roles: user.roles as Role[],
      status: user.status as unknown as UserStatus,
      emailVerifiedAt: user.emailVerifiedAt,
    };
  }

  private mapOtp(otp: {
    id: string;
    userId: string | null;
    email: string;
    purpose: string;
    codeHash: string;
    attempts: number;
    expiresAt: Date;
    usedAt: Date | null;
    createdAt: Date;
  }): OtpCodeRecord {
    return {
      id: otp.id,
      userId: otp.userId,
      email: otp.email,
      purpose: otp.purpose as OtpPurpose,
      codeHash: otp.codeHash,
      attempts: otp.attempts,
      expiresAt: otp.expiresAt,
      usedAt: otp.usedAt,
      createdAt: otp.createdAt,
    };
  }

  async findUserByEmail(
    email: string,
    tx?: TransactionContext,
  ): Promise<AuthUserRecord | null> {
    const user = await this.getClient(tx).user.findUnique({ where: { email } });
    return user ? this.mapUser(user) : null;
  }

  async findUserById(
    userId: string,
    tx?: TransactionContext,
  ): Promise<AuthUserRecord | null> {
    const user = await this.getClient(tx).user.findUnique({
      where: { id: userId },
    });
    return user ? this.mapUser(user) : null;
  }

  async createUser(
    input: CreateUserInput,
    tx?: TransactionContext,
  ): Promise<AuthUserRecord> {
    const user = await this.getClient(tx).user.create({
      data: {
        email: input.email,
        passwordHash: input.passwordHash,
        fullName: input.fullName,
        phone: input.phone,
        roles: input.roles,
        status: input.status,
      },
    });
    return this.mapUser(user);
  }

  async markUserEmailVerified(
    userId: string,
    verifiedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).user.update({
      where: { id: userId },
      data: { emailVerifiedAt: verifiedAt },
    });
  }

  async updateUserPassword(
    userId: string,
    passwordHash: string,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async createRefreshToken(
    input: CreateRefreshTokenInput,
    tx?: TransactionContext,
  ): Promise<RefreshTokenRecord> {
    return this.getClient(tx).refreshToken.create({
      data: {
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
    });
  }

  async findRefreshTokenByHash(
    tokenHash: string,
    tx?: TransactionContext,
  ): Promise<RefreshTokenRecord | null> {
    return this.getClient(tx).refreshToken.findUnique({
      where: { tokenHash },
    });
  }

  async revokeRefreshTokenById(
    id: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<boolean> {
    const result = await this.getClient(tx).refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt },
    });
    return result.count === 1;
  }

  async revokeRefreshTokenByHash(
    userId: string,
    tokenHash: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).refreshToken.updateMany({
      where: { userId, tokenHash, revokedAt: null },
      data: { revokedAt },
    });
  }

  async revokeAllUserRefreshTokens(
    userId: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt },
    });
  }

  async createOtpCode(
    input: CreateOtpInput,
    tx?: TransactionContext,
  ): Promise<OtpCodeRecord> {
    const otp = await this.getClient(tx).otpCode.create({
      data: {
        userId: input.userId,
        email: input.email,
        purpose: input.purpose,
        codeHash: input.codeHash,
        expiresAt: input.expiresAt,
      },
    });
    return this.mapOtp(otp);
  }

  async findLatestOtp(
    email: string,
    purpose: OtpPurpose,
    tx?: TransactionContext,
  ): Promise<OtpCodeRecord | null> {
    const otp = await this.getClient(tx).otpCode.findFirst({
      where: { email, purpose },
      orderBy: { createdAt: 'desc' },
    });
    return otp ? this.mapOtp(otp) : null;
  }

  async invalidateActiveOtps(
    email: string,
    purpose: OtpPurpose,
    usedAt: Date,
    tx?: TransactionContext,
  ): Promise<void> {
    await this.getClient(tx).otpCode.updateMany({
      where: { email, purpose, usedAt: null },
      data: { usedAt },
    });
  }

  async incrementOtpAttempts(
    id: string,
    tx?: TransactionContext,
  ): Promise<OtpCodeRecord> {
    const otp = await this.getClient(tx).otpCode.update({
      where: { id },
      data: { attempts: { increment: 1 } },
    });
    return this.mapOtp(otp);
  }

  async markOtpUsed(
    id: string,
    usedAt: Date,
    tx?: TransactionContext,
  ): Promise<boolean> {
    const result = await this.getClient(tx).otpCode.updateMany({
      where: { id, usedAt: null },
      data: { usedAt },
    });
    return result.count === 1;
  }

  async deleteOtpById(id: string, tx?: TransactionContext): Promise<void> {
    await this.getClient(tx).otpCode.deleteMany({
      where: { id },
    });
  }
}
