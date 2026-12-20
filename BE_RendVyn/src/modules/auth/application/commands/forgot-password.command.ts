import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import { OtpPurpose } from '../../../../shared/domain/otp-purpose.enum';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import {
  type IMailSender,
  MAIL_SENDER,
} from '../../../mail/application/mail-sender.interface';
import { AUTH_DEFAULTS } from '../../domain/auth.constants';
import {
  AccountLockedError,
  MailDeliveryFailedError,
} from '../../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../domain/auth.repository.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../domain/token-service.interface';
import { generateNumericOtpCode, normalizeEmail } from '../otp.helper';

export interface ForgotPasswordResult {
  otpExpiresInSeconds: number;
}

export class ForgotPasswordCommand {
  constructor(public readonly email: string) {}
}

@CommandHandler(ForgotPasswordCommand)
export class ForgotPasswordHandler implements ICommandHandler<
  ForgotPasswordCommand,
  ForgotPasswordResult
> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(MAIL_SENDER)
    private readonly mailSender: IMailSender,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: ForgotPasswordCommand): Promise<ForgotPasswordResult> {
    const email = normalizeEmail(command.email);
    const otpExpiresInSeconds = this.tokenService.getOtpExpiresInSeconds();
    const user = await this.authRepository.findUserByEmail(email);

    // Không tiết lộ email có tồn tại trong hệ thống hay không
    if (!user) {
      return { otpExpiresInSeconds };
    }
    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }

    const now = new Date();
    const otpCode = generateNumericOtpCode(AUTH_DEFAULTS.OTP_LENGTH);
    const codeHash = this.tokenService.hashOpaqueValue(otpCode);
    const expiresAt = new Date(now.getTime() + otpExpiresInSeconds * 1000);

    await this.unitOfWork.runInTransaction(async (tx) => {
      await this.authRepository.invalidateActiveOtps(
        email,
        OtpPurpose.RESET_PASSWORD,
        now,
        tx,
      );
      await this.authRepository.createOtpCode(
        {
          userId: user.id,
          email,
          purpose: OtpPurpose.RESET_PASSWORD,
          codeHash,
          expiresAt,
        },
        tx,
      );
    });

    try {
      await this.mailSender.sendOtpEmail({
        to: email,
        purpose: OtpPurpose.RESET_PASSWORD,
        otpCode,
        expiresInMinutes: Math.ceil(otpExpiresInSeconds / 60),
      });
    } catch {
      throw new MailDeliveryFailedError();
    }

    return { otpExpiresInSeconds };
  }
}
