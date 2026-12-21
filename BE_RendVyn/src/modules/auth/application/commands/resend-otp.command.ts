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
  EmailAlreadyVerifiedError,
  MailDeliveryFailedError,
  OtpCooldownActiveError,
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

export interface ResendOtpResult {
  otpExpiresInSeconds: number;
  cooldownSeconds: number;
}

export class ResendOtpCommand {
  constructor(
    public readonly email: string,
    public readonly purpose: OtpPurpose,
  ) {}
}

@CommandHandler(ResendOtpCommand)
export class ResendOtpHandler implements ICommandHandler<
  ResendOtpCommand,
  ResendOtpResult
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

  async execute(command: ResendOtpCommand): Promise<ResendOtpResult> {
    const email = normalizeEmail(command.email);
    const otpExpiresInSeconds = this.tokenService.getOtpExpiresInSeconds();
    const cooldownSeconds = this.tokenService.getOtpResendCooldownSeconds();
    const now = new Date();

    const user = await this.authRepository.findUserByEmail(email);
    if (!user) {
      return { otpExpiresInSeconds, cooldownSeconds };
    }
    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }
    if (
      command.purpose === OtpPurpose.VERIFY_EMAIL &&
      user.emailVerifiedAt !== null
    ) {
      throw new EmailAlreadyVerifiedError();
    }

    const latestOtp = await this.authRepository.findLatestOtp(
      email,
      command.purpose,
    );
    if (latestOtp) {
      const elapsedSeconds = Math.floor(
        (now.getTime() - latestOtp.createdAt.getTime()) / 1000,
      );
      if (elapsedSeconds < cooldownSeconds) {
        throw new OtpCooldownActiveError(cooldownSeconds - elapsedSeconds);
      }
    }

    const otpCode = generateNumericOtpCode(AUTH_DEFAULTS.OTP_LENGTH);
    const codeHash = this.tokenService.hashOpaqueValue(otpCode);
    const expiresAt = new Date(now.getTime() + otpExpiresInSeconds * 1000);

    const createdOtp = await this.unitOfWork.runInTransaction(async (tx) => {
      await this.authRepository.invalidateActiveOtps(
        email,
        command.purpose,
        now,
        tx,
      );
      return this.authRepository.createOtpCode(
        {
          userId: user.id,
          email,
          purpose: command.purpose,
          codeHash,
          expiresAt,
        },
        tx,
      );
    });

    try {
      await this.mailSender.sendOtpEmail({
        to: email,
        purpose: command.purpose,
        otpCode,
        expiresInMinutes: Math.ceil(otpExpiresInSeconds / 60),
      });
    } catch {
      await this.authRepository
        .deleteOtpById(createdOtp.id)
        .catch(() => undefined);
      throw new MailDeliveryFailedError();
    }

    return { otpExpiresInSeconds, cooldownSeconds };
  }
}
