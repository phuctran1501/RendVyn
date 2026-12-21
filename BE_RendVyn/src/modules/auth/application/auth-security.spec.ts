import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DomainError } from '../../../shared/domain/domain.error';
import { OtpPurpose } from '../../../shared/domain/otp-purpose.enum';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';
import { IUnitOfWork } from '../../../shared/application/unit-of-work.interface';
import { JwtAuthGuard } from '../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/presentation/guards/roles.guard';
import { AuthenticatedRequest } from '../../../shared/presentation/types/authenticated-request.interface';
import { IMailSender } from '../../mail/application/mail-sender.interface';
import {
  AccountLockedError,
  OtpInvalidError,
  OtpMaxAttemptsError,
  RefreshTokenInvalidError,
} from '../domain/auth.errors';
import {
  AuthUserRecord,
  IAuthRepository,
  OtpCodeRecord,
  RefreshTokenRecord,
} from '../domain/auth.repository.interface';
import { ITokenService } from '../domain/token-service.interface';
import {
  ForgotPasswordCommand,
  ForgotPasswordHandler,
} from './commands/forgot-password.command';
import {
  RefreshTokenCommand,
  RefreshTokenHandler,
} from './commands/refresh-token.command';
import { verifyActiveOtpOrThrow } from './otp.helper';

function createMockTokenService(
  overrides: Partial<ITokenService> = {},
): ITokenService {
  return {
    signAccessToken: jest.fn().mockResolvedValue('access-token'),
    verifyAccessToken: jest.fn(),
    generateRefreshToken: jest.fn().mockReturnValue('new-refresh-token'),
    hashOpaqueValue: jest.fn((value: string) => `hash:${value}`),
    getAccessExpiresInSeconds: jest.fn().mockReturnValue(900),
    getRefreshExpiresInMs: jest.fn().mockReturnValue(7 * 24 * 60 * 60 * 1000),
    getOtpExpiresInSeconds: jest.fn().mockReturnValue(300),
    getOtpMaxAttempts: jest.fn().mockReturnValue(5),
    getOtpResendCooldownSeconds: jest.fn().mockReturnValue(60),
    ...overrides,
  };
}

describe('Auth Application Security Logic', () => {
  it('increases OTP attempts and locks OTP with 429 on 5th wrong code', async () => {
    const now = new Date('2026-12-20T12:00:00.000Z');
    const otpRecord: OtpCodeRecord = {
      id: 'otp-1',
      userId: 'user-1',
      email: 'test@example.com',
      purpose: OtpPurpose.VERIFY_EMAIL,
      codeHash: 'hash:123456',
      attempts: 4,
      expiresAt: new Date(now.getTime() + 60_000),
      usedAt: null,
      createdAt: now,
    };

    const incrementOtpAttempts = jest
      .fn()
      .mockResolvedValue({ ...otpRecord, attempts: 5 });
    const markOtpUsed = jest.fn().mockResolvedValue(true);
    const authRepository = {
      findLatestOtp: jest.fn().mockResolvedValue(otpRecord),
      incrementOtpAttempts,
      markOtpUsed,
    } as unknown as IAuthRepository;

    await expect(
      verifyActiveOtpOrThrow({
        authRepository,
        tokenService: createMockTokenService(),
        email: 'test@example.com',
        purpose: OtpPurpose.VERIFY_EMAIL,
        otpCode: '000000',
        now,
      }),
    ).rejects.toBeInstanceOf(OtpMaxAttemptsError);

    expect(incrementOtpAttempts).toHaveBeenCalledWith('otp-1');
    expect(markOtpUsed).toHaveBeenCalledWith('otp-1', now);
  });

  it('throws OtpInvalidError when OTP is wrong and under max attempts', async () => {
    const now = new Date('2026-12-20T12:00:00.000Z');
    const otpRecord: OtpCodeRecord = {
      id: 'otp-2',
      userId: 'user-1',
      email: 'test@example.com',
      purpose: OtpPurpose.VERIFY_EMAIL,
      codeHash: 'hash:123456',
      attempts: 1,
      expiresAt: new Date(now.getTime() + 60_000),
      usedAt: null,
      createdAt: now,
    };

    const markOtpUsed = jest.fn();
    const authRepository = {
      findLatestOtp: jest.fn().mockResolvedValue(otpRecord),
      incrementOtpAttempts: jest
        .fn()
        .mockResolvedValue({ ...otpRecord, attempts: 2 }),
      markOtpUsed,
    } as unknown as IAuthRepository;

    await expect(
      verifyActiveOtpOrThrow({
        authRepository,
        tokenService: createMockTokenService(),
        email: 'test@example.com',
        purpose: OtpPurpose.VERIFY_EMAIL,
        otpCode: '999999',
        now,
      }),
    ).rejects.toBeInstanceOf(OtpInvalidError);

    expect(markOtpUsed).not.toHaveBeenCalled();
  });

  it('revokes all user refresh tokens when a revoked token is reused', async () => {
    const revokedToken: RefreshTokenRecord = {
      id: 'rt-1',
      userId: 'user-42',
      tokenHash: 'hash:old-token',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(Date.now() - 10_000),
      createdAt: new Date(Date.now() - 20_000),
    };

    const revokeAllUserRefreshTokens = jest.fn().mockResolvedValue(undefined);
    const authRepository = {
      findRefreshTokenByHash: jest.fn().mockResolvedValue(revokedToken),
      revokeAllUserRefreshTokens,
    } as unknown as IAuthRepository;

    const unitOfWork: IUnitOfWork = {
      runInTransaction: jest.fn(),
    };

    const handler = new RefreshTokenHandler(
      authRepository,
      createMockTokenService(),
      unitOfWork,
    );

    await expect(
      handler.execute(new RefreshTokenCommand('old-token')),
    ).rejects.toBeInstanceOf(RefreshTokenInvalidError);

    expect(revokeAllUserRefreshTokens).toHaveBeenCalledWith(
      'user-42',
      expect.any(Date),
    );
  });

  it('returns 200 payload silently on forgot-password for unknown email', async () => {
    const findUserByEmail = jest.fn().mockResolvedValue(null);
    const authRepository = {
      findUserByEmail,
    } as unknown as IAuthRepository;

    const sendOtpEmail = jest.fn();
    const mailSender: IMailSender = {
      sendOtpEmail,
    };

    const unitOfWork: IUnitOfWork = {
      runInTransaction: jest.fn(),
    };

    const handler = new ForgotPasswordHandler(
      authRepository,
      createMockTokenService(),
      mailSender,
      unitOfWork,
    );

    const result = await handler.execute(
      new ForgotPasswordCommand('  Unknown@Example.COM '),
    );

    expect(result).toEqual({ otpExpiresInSeconds: 300 });
    expect(findUserByEmail).toHaveBeenCalledWith('unknown@example.com');
    expect(sendOtpEmail).not.toHaveBeenCalled();
  });

  it('blocks concurrent refresh reuse when revokeRefreshTokenById returns false', async () => {
    const activeToken: RefreshTokenRecord = {
      id: 'rt-concurrent',
      userId: 'user-7',
      tokenHash: 'hash:shared-token',
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      createdAt: new Date(Date.now() - 10_000),
    };
    const activeUser: AuthUserRecord = {
      id: 'user-7',
      email: 'user7@example.com',
      passwordHash: 'hashed',
      fullName: 'User 7',
      phone: null,
      avatarUrl: null,
      roles: [Role.CUSTOMER],
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
    };

    const createRefreshToken = jest.fn();
    const revokeAllUserRefreshTokens = jest.fn().mockResolvedValue(undefined);
    const authRepository = {
      findRefreshTokenByHash: jest.fn().mockResolvedValue(activeToken),
      findUserById: jest.fn().mockResolvedValue(activeUser),
      revokeRefreshTokenById: jest.fn().mockResolvedValue(false),
      createRefreshToken,
      revokeAllUserRefreshTokens,
    } as unknown as IAuthRepository;

    const unitOfWork: IUnitOfWork = {
      runInTransaction: jest.fn((work: (tx: unknown) => Promise<unknown>) =>
        work({}),
      ),
    };

    const handler = new RefreshTokenHandler(
      authRepository,
      createMockTokenService(),
      unitOfWork,
    );

    await expect(
      handler.execute(new RefreshTokenCommand('shared-token')),
    ).rejects.toBeInstanceOf(RefreshTokenInvalidError);

    expect(createRefreshToken).not.toHaveBeenCalled();
    expect(revokeAllUserRefreshTokens).toHaveBeenCalledWith(
      'user-7',
      expect.any(Date),
    );
  });

  it('JwtAuthGuard rejects missing/invalid bearer token (401) and locked user (403)', async () => {
    const lockedUser: AuthUserRecord = {
      id: 'user-locked',
      email: 'locked@example.com',
      passwordHash: 'hashed',
      fullName: 'Locked User',
      phone: null,
      avatarUrl: null,
      roles: [Role.CUSTOMER],
      status: UserStatus.LOCKED,
      emailVerifiedAt: new Date(),
    };

    const authRepository = {
      findUserById: jest.fn().mockResolvedValue(lockedUser),
    } as unknown as IAuthRepository;

    const tokenService = createMockTokenService({
      verifyAccessToken: jest.fn().mockResolvedValue({
        sub: 'user-locked',
        email: 'locked@example.com',
        roles: [Role.CUSTOMER],
      }),
    });

    const guard = new JwtAuthGuard(tokenService, authRepository);
    const makeContext = (authorization?: string) =>
      ({
        switchToHttp: () => ({
          getRequest: () =>
            ({
              headers: authorization ? { authorization } : {},
              cookies: {},
            }) as AuthenticatedRequest,
        }),
      }) as ExecutionContext;

    await expect(guard.canActivate(makeContext())).rejects.toMatchObject({
      statusCode: 401,
    });

    await expect(
      guard.canActivate(makeContext('Basic abc')),
    ).rejects.toMatchObject({
      statusCode: 401,
    });

    await expect(
      guard.canActivate(makeContext('Bearer valid-token')),
    ).rejects.toBeInstanceOf(AccountLockedError);
  });

  it('RolesGuard enforces @Roles metadata (403 when missing, true when matched)', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([Role.ADMIN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const makeContext = (roles: Role[]) =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () =>
            ({
              user: {
                id: 'u-1',
                email: 'u1@example.com',
                roles,
                status: UserStatus.ACTIVE,
              },
            }) as AuthenticatedRequest,
        }),
      }) as ExecutionContext;

    expect(() => guard.canActivate(makeContext([Role.CUSTOMER]))).toThrow(
      DomainError,
    );
    expect(guard.canActivate(makeContext([Role.ADMIN]))).toBe(true);
  });
});
