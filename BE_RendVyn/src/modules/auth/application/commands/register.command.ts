import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import { OtpPurpose } from '../../../../shared/domain/otp-purpose.enum';
import { Role } from '../../../../shared/domain/role.enum';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import {
  type IMailSender,
  MAIL_SENDER,
} from '../../../mail/application/mail-sender.interface';
import { AUTH_DEFAULTS } from '../../domain/auth.constants';
import {
  EmailAlreadyExistsError,
  MailDeliveryFailedError,
} from '../../domain/auth.errors';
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
import { generateNumericOtpCode, normalizeEmail } from '../otp.helper';

export interface RegisterResult {
  userId: string;
  email: string;
  otpExpiresInSeconds: number;
}

export class RegisterCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly fullName: string,
    public readonly phone?: string,
  ) {}
}

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<
  RegisterCommand,
  RegisterResult
> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(MAIL_SENDER)
    private readonly mailSender: IMailSender,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: RegisterCommand): Promise<RegisterResult> {
    const email = normalizeEmail(command.email);
    const existing = await this.authRepository.findUserByEmail(email);
    if (existing) {
      throw new EmailAlreadyExistsError();
    }

    const passwordHash = await this.passwordHasher.hash(command.password);
    const otpCode = generateNumericOtpCode(AUTH_DEFAULTS.OTP_LENGTH);
    const codeHash = this.tokenService.hashOpaqueValue(otpCode);
    const otpExpiresInSeconds = this.tokenService.getOtpExpiresInSeconds();
    const expiresAt = new Date(Date.now() + otpExpiresInSeconds * 1000);

    const { createdUser: user, createdOtp } =
      await this.unitOfWork.runInTransaction(async (tx) => {
        const createdUser = await this.authRepository.createUser(
          {
            email,
            passwordHash,
            fullName: command.fullName.trim(),
            phone: command.phone?.trim() || null,
            roles: [Role.CUSTOMER],
            status: UserStatus.ACTIVE,
          },
          tx,
        );

        const otp = await this.authRepository.createOtpCode(
          {
            userId: createdUser.id,
            email,
            purpose: OtpPurpose.VERIFY_EMAIL,
            codeHash,
            expiresAt,
          },
          tx,
        );

        return { createdUser, createdOtp: otp };
      });

    try {
      await this.mailSender.sendOtpEmail({
        to: email,
        purpose: OtpPurpose.VERIFY_EMAIL,
        otpCode,
        expiresInMinutes: Math.ceil(otpExpiresInSeconds / 60),
      });
    } catch {
      await this.authRepository
        .deleteOtpById(createdOtp.id)
        .catch(() => undefined);
      throw new MailDeliveryFailedError();
    }

    return {
      userId: user.id,
      email: user.email,
      otpExpiresInSeconds,
    };
  }
}
