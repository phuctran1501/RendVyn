import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import { OtpPurpose } from '../../../../shared/domain/otp-purpose.enum';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import { AccountLockedError, OtpInvalidError } from '../../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../domain/auth.repository.interface';
import {
  type IPasswordHasher,
  PASSWORD_HASHER,
} from '../../domain/password-hasher.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../domain/token-service.interface';
import { normalizeEmail, verifyActiveOtpOrThrow } from '../otp.helper';

export class ResetPasswordCommand {
  constructor(
    public readonly email: string,
    public readonly otpCode: string,
    public readonly newPassword: string,
  ) {}
}

@CommandHandler(ResetPasswordCommand)
export class ResetPasswordHandler implements ICommandHandler<
  ResetPasswordCommand,
  null
> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: ResetPasswordCommand): Promise<null> {
    const email = normalizeEmail(command.email);
    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new OtpInvalidError();
    }
    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }

    const now = new Date();
    const otp = await verifyActiveOtpOrThrow({
      authRepository: this.authRepository,
      tokenService: this.tokenService,
      email,
      purpose: OtpPurpose.RESET_PASSWORD,
      otpCode: command.otpCode,
      now,
    });

    const passwordHash = await this.passwordHasher.hash(command.newPassword);

    await this.unitOfWork.runInTransaction(async (tx) => {
      const marked = await this.authRepository.markOtpUsed(otp.id, now, tx);
      if (!marked) {
        throw new OtpInvalidError();
      }
      await this.authRepository.updateUserPassword(user.id, passwordHash, tx);
      await this.authRepository.revokeAllUserRefreshTokens(user.id, now, tx);
    });

    return null;
  }
}
