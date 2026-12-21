import { TransactionContext } from '../../../shared/application/unit-of-work.interface';
import { OtpPurpose } from '../../../shared/domain/otp-purpose.enum';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';

/**
 * Token DI cho repository xác thực.
 */
export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

export interface AuthUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  roles: Role[];
  status: UserStatus;
  emailVerifiedAt: Date | null;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface OtpCodeRecord {
  id: string;
  userId: string | null;
  email: string;
  purpose: OtpPurpose;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string | null;
  roles: Role[];
  status: UserStatus;
}

export interface CreateRefreshTokenInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface CreateOtpInput {
  userId: string | null;
  email: string;
  purpose: OtpPurpose;
  codeHash: string;
  expiresAt: Date;
}

/**
 * Port truy cập dữ liệu cho module auth (không phụ thuộc Prisma).
 */
export interface IAuthRepository {
  findUserByEmail(
    email: string,
    tx?: TransactionContext,
  ): Promise<AuthUserRecord | null>;
  findUserById(
    userId: string,
    tx?: TransactionContext,
  ): Promise<AuthUserRecord | null>;
  createUser(
    input: CreateUserInput,
    tx?: TransactionContext,
  ): Promise<AuthUserRecord>;
  markUserEmailVerified(
    userId: string,
    verifiedAt: Date,
    tx?: TransactionContext,
  ): Promise<void>;
  updateUserPassword(
    userId: string,
    passwordHash: string,
    tx?: TransactionContext,
  ): Promise<void>;

  createRefreshToken(
    input: CreateRefreshTokenInput,
    tx?: TransactionContext,
  ): Promise<RefreshTokenRecord>;
  findRefreshTokenByHash(
    tokenHash: string,
    tx?: TransactionContext,
  ): Promise<RefreshTokenRecord | null>;
  revokeRefreshTokenById(
    id: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<boolean>;
  revokeRefreshTokenByHash(
    userId: string,
    tokenHash: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void>;
  revokeAllUserRefreshTokens(
    userId: string,
    revokedAt: Date,
    tx?: TransactionContext,
  ): Promise<void>;

  createOtpCode(
    input: CreateOtpInput,
    tx?: TransactionContext,
  ): Promise<OtpCodeRecord>;
  findLatestOtp(
    email: string,
    purpose: OtpPurpose,
    tx?: TransactionContext,
  ): Promise<OtpCodeRecord | null>;
  invalidateActiveOtps(
    email: string,
    purpose: OtpPurpose,
    usedAt: Date,
    tx?: TransactionContext,
  ): Promise<void>;
  incrementOtpAttempts(
    id: string,
    tx?: TransactionContext,
  ): Promise<OtpCodeRecord>;
  markOtpUsed(
    id: string,
    usedAt: Date,
    tx?: TransactionContext,
  ): Promise<boolean>;
  deleteOtpById(id: string, tx?: TransactionContext): Promise<void>;
}
