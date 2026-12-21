import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from '../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/presentation/guards/roles.guard';
import { MailModule } from '../mail/mail.module';
import { ForgotPasswordHandler } from './application/commands/forgot-password.command';
import { LoginHandler } from './application/commands/login.command';
import { LogoutHandler } from './application/commands/logout.command';
import { RefreshTokenHandler } from './application/commands/refresh-token.command';
import { RegisterHandler } from './application/commands/register.command';
import { ResendOtpHandler } from './application/commands/resend-otp.command';
import { ResetPasswordHandler } from './application/commands/reset-password.command';
import { VerifyEmailHandler } from './application/commands/verify-email.command';
import { AUTH_REPOSITORY } from './domain/auth.repository.interface';
import { PASSWORD_HASHER } from './domain/password-hasher.interface';
import { TOKEN_SERVICE } from './domain/token-service.interface';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password.hasher';
import { JwtTokenService } from './infrastructure/jwt-token.service';
import { PrismaAuthRepository } from './infrastructure/prisma-auth.repository';
import { AuthController } from './presentation/auth.controller';

const COMMAND_HANDLERS = [
  RegisterHandler,
  VerifyEmailHandler,
  ResendOtpHandler,
  LoginHandler,
  RefreshTokenHandler,
  LogoutHandler,
  ForgotPasswordHandler,
  ResetPasswordHandler,
];

@Global()
@Module({
  imports: [JwtModule.register({}), MailModule],
  controllers: [AuthController],
  providers: [
    ...COMMAND_HANDLERS,
    {
      provide: AUTH_REPOSITORY,
      useClass: PrismaAuthRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasher,
    },
    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenService,
    },
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [AUTH_REPOSITORY, TOKEN_SERVICE, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
