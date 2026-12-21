import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Role } from '../../../../shared/domain/role.enum';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import {
  AccountLockedError,
  EmailNotVerifiedError,
  InvalidCredentialsError,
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
import { normalizeEmail } from '../otp.helper';

export interface AuthenticatedUserView {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  roles: Role[];
  status: UserStatus;
}

export interface LoginResult {
  accessToken: string;
  expiresInSeconds: number;
  user: AuthenticatedUserView;
  rawRefreshToken: string;
}

export class LoginCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}
}

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<
  LoginCommand,
  LoginResult
> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const email = normalizeEmail(command.email);
    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new InvalidCredentialsError();
    }

    const isPasswordValid = await this.passwordHasher.compare(
      command.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new InvalidCredentialsError();
    }

    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }
    if (user.emailVerifiedAt === null) {
      throw new EmailNotVerifiedError();
    }

    const rawRefreshToken = this.tokenService.generateRefreshToken();
    const tokenHash = this.tokenService.hashOpaqueValue(rawRefreshToken);
    const expiresAt = new Date(
      Date.now() + this.tokenService.getRefreshExpiresInMs(),
    );

    await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const accessToken = await this.tokenService.signAccessToken({
      sub: user.id,
      email: user.email,
      roles: user.roles,
    });

    return {
      accessToken,
      expiresInSeconds: this.tokenService.getAccessExpiresInSeconds(),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        roles: user.roles,
        status: user.status,
      },
      rawRefreshToken,
    };
  }
}
