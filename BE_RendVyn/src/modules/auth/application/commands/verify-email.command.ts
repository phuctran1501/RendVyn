import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import { OtpPurpose } from '../../../../shared/domain/otp-purpose.enum';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import {
  AccountLockedError,
  EmailAlreadyVerifiedError,
  OtpInvalidError,
  UserNotFoundError,
} from '../../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../domain/auth.repository.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../domain/token-service.interface';
import { normalizeEmail, verifyActiveOtpOrThrow } from '../otp.helper';

export interface VerifyEmailResult {
  verified: true;
}

export class VerifyEmailCommand {
  constructor(
    public readonly email: string,
    public readonly otpCode: string,
  ) {}
}

@CommandHandler(VerifyEmailCommand)
export class VerifyEmailHandler implements ICommandHandler<
  VerifyEmailCommand,
  VerifyEmailResult
> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: VerifyEmailCommand): Promise<VerifyEmailResult> {
    const email = normalizeEmail(command.email);
    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new UserNotFoundError();
    }
    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }
    if (user.emailVerifiedAt !== null) {
      throw new EmailAlreadyVerifiedError();
    }

    const now = new Date();
    const otp = await verifyActiveOtpOrThrow({
      authRepository: this.authRepository,
      tokenService: this.tokenService,
      email,
      purpose: OtpPurpose.VERIFY_EMAIL,
      otpCode: command.otpCode,
      now,
    });

    await this.unitOfWork.runInTransaction(async (tx) => {
      const marked = await this.authRepository.markOtpUsed(otp.id, now, tx);
      if (!marked) {
        throw new OtpInvalidError();
      }
      await this.authRepository.markUserEmailVerified(user.id, now, tx);
    });

    return { verified: true };
  }
}
