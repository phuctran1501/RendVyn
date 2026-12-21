import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import { AUTH_LOG_MESSAGES } from '../../domain/auth.constants';
import {
  AccountLockedError,
  RefreshTokenExpiredError,
  RefreshTokenInvalidError,
} from '../../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../domain/auth.repository.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../domain/token-service.interface';

export interface RefreshTokenResult {
  accessToken: string;
  expiresInSeconds: number;
  rawRefreshToken: string;
}

export class RefreshTokenCommand {
  constructor(public readonly rawRefreshToken: string | undefined) {}
}

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenHandler implements ICommandHandler<
  RefreshTokenCommand,
  RefreshTokenResult
> {
  private readonly logger = new Logger(RefreshTokenHandler.name);

  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<RefreshTokenResult> {
    if (!command.rawRefreshToken) {
      throw new RefreshTokenInvalidError();
    }

    const now = new Date();
    const tokenHash = this.tokenService.hashOpaqueValue(
      command.rawRefreshToken,
    );
    const existingToken =
      await this.authRepository.findRefreshTokenByHash(tokenHash);

    if (!existingToken) {
      throw new RefreshTokenInvalidError();
    }

    // Reuse detection: token đã thu hồi bị dùng lại → thu hồi toàn bộ phiên của user
    if (existingToken.revokedAt !== null) {
      this.logger.warn(
        AUTH_LOG_MESSAGES.REFRESH_TOKEN_REUSE_DETECTED(existingToken.userId),
      );
      await this.authRepository.revokeAllUserRefreshTokens(
        existingToken.userId,
        now,
      );
      throw new RefreshTokenInvalidError();
    }

    if (existingToken.expiresAt.getTime() <= now.getTime()) {
      throw new RefreshTokenExpiredError();
    }

    const user = await this.authRepository.findUserById(existingToken.userId);
    if (!user) {
      throw new RefreshTokenInvalidError();
    }
    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }

    const newRawRefreshToken = this.tokenService.generateRefreshToken();
    const newTokenHash = this.tokenService.hashOpaqueValue(newRawRefreshToken);
    const newExpiresAt = new Date(
      now.getTime() + this.tokenService.getRefreshExpiresInMs(),
    );

    const rotated = await this.unitOfWork.runInTransaction(async (tx) => {
      const revoked = await this.authRepository.revokeRefreshTokenById(
        existingToken.id,
        now,
        tx,
      );
      if (!revoked) {
        return false;
      }
      await this.authRepository.createRefreshToken(
        {
          userId: user.id,
          tokenHash: newTokenHash,
          expiresAt: newExpiresAt,
        },
        tx,
      );
      return true;
    });

    if (!rotated) {
      this.logger.warn(
        AUTH_LOG_MESSAGES.REFRESH_TOKEN_REUSE_DETECTED(existingToken.userId),
      );
      await this.authRepository.revokeAllUserRefreshTokens(
        existingToken.userId,
        now,
      );
      throw new RefreshTokenInvalidError();
    }

    const accessToken = await this.tokenService.signAccessToken({
      sub: user.id,
      email: user.email,
      roles: user.roles,
    });

    return {
      accessToken,
      expiresInSeconds: this.tokenService.getAccessExpiresInSeconds(),
      rawRefreshToken: newRawRefreshToken,
    };
  }
}
