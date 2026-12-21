import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../../shared/presentation/decorators/current-user.decorator';
import { ResponseMessage } from '../../../shared/presentation/decorators/response-message.decorator';
import { JwtAuthGuard } from '../../../shared/presentation/guards/jwt-auth.guard';
import { DomainError } from '../../../shared/domain/domain.error';
import {
  ForgotPasswordCommand,
  ForgotPasswordResult,
} from '../application/commands/forgot-password.command';
import {
  LoginCommand,
  LoginResult,
} from '../application/commands/login.command';
import { LogoutCommand } from '../application/commands/logout.command';
import {
  RefreshTokenCommand,
  RefreshTokenResult,
} from '../application/commands/refresh-token.command';
import {
  RegisterCommand,
  RegisterResult,
} from '../application/commands/register.command';
import {
  ResendOtpCommand,
  ResendOtpResult,
} from '../application/commands/resend-otp.command';
import { ResetPasswordCommand } from '../application/commands/reset-password.command';
import {
  VerifyEmailCommand,
  VerifyEmailResult,
} from '../application/commands/verify-email.command';
import {
  AUTH_COOKIE,
  AUTH_DEFAULTS,
  AUTH_ENV_KEYS,
  AUTH_MESSAGES,
} from '../domain/auth.constants';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../domain/token-service.interface';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import {
  clearRefreshCookie,
  readRefreshCookie,
  setRefreshCookie,
} from './refresh-cookie.helper';

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const AUTH_THROTTLE_OPTIONS = {
  default: {
    ttl: () =>
      parsePositiveInt(
        process.env[AUTH_ENV_KEYS.AUTH_THROTTLE_TTL_MS],
        AUTH_DEFAULTS.THROTTLE_TTL_MS,
      ),
    limit: () =>
      parsePositiveInt(
        process.env[AUTH_ENV_KEYS.AUTH_THROTTLE_LIMIT],
        AUTH_DEFAULTS.THROTTLE_LIMIT,
      ),
  },
};

const REFRESH_THROTTLE_OPTIONS = {
  default: {
    ttl: () =>
      parsePositiveInt(
        process.env[AUTH_ENV_KEYS.AUTH_THROTTLE_TTL_MS],
        AUTH_DEFAULTS.THROTTLE_TTL_MS,
      ),
    limit: () =>
      parsePositiveInt(
        process.env[AUTH_ENV_KEYS.AUTH_REFRESH_THROTTLE_LIMIT],
        AUTH_DEFAULTS.REFRESH_THROTTLE_LIMIT,
      ),
  },
};

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly isProduction: boolean;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly configService: ConfigService,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
  ) {
    this.isProduction =
      this.configService.get<string>(AUTH_ENV_KEYS.NODE_ENV) ===
      AUTH_COOKIE.PRODUCTION_ENV;
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @Throttle(AUTH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.REGISTER_SUCCESS)
  @ApiOperation({ summary: 'Đăng ký tài khoản CUSTOMER và gửi OTP email' })
  async register(@Body() dto: RegisterDto): Promise<RegisterResult> {
    return this.commandBus.execute(
      new RegisterCommand(dto.email, dto.password, dto.fullName, dto.phone),
    );
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @Throttle(AUTH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.VERIFY_EMAIL_SUCCESS)
  @ApiOperation({ summary: 'Xác minh email bằng mã OTP 6 chữ số' })
  async verifyEmail(@Body() dto: VerifyEmailDto): Promise<VerifyEmailResult> {
    return this.commandBus.execute(
      new VerifyEmailCommand(dto.email, dto.otpCode),
    );
  }

  @Post('resend-otp')
  @HttpCode(HttpStatus.OK)
  @Throttle(AUTH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.RESEND_OTP_SUCCESS)
  @ApiOperation({ summary: 'Gửi lại mã OTP qua email' })
  async resendOtp(@Body() dto: ResendOtpDto): Promise<ResendOtpResult> {
    return this.commandBus.execute(
      new ResendOtpCommand(dto.email, dto.purpose),
    );
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle(AUTH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.LOGIN_SUCCESS)
  @ApiOperation({
    summary: 'Đăng nhập, trả Access Token trong body và Refresh Token cookie',
  })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Omit<LoginResult, 'rawRefreshToken'>> {
    const result = await this.commandBus.execute<LoginCommand, LoginResult>(
      new LoginCommand(dto.email, dto.password),
    );

    setRefreshCookie(
      res,
      result.rawRefreshToken,
      this.tokenService.getRefreshExpiresInMs(),
      this.isProduction,
    );

    return {
      accessToken: result.accessToken,
      expiresInSeconds: result.expiresInSeconds,
      user: result.user,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle(REFRESH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.REFRESH_SUCCESS)
  @ApiOperation({
    summary: 'Xoay vòng Refresh Token qua cookie và cấp Access Token mới',
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Omit<RefreshTokenResult, 'rawRefreshToken'>> {
    const rawRefreshToken = readRefreshCookie(req);

    try {
      const result = await this.commandBus.execute<
        RefreshTokenCommand,
        RefreshTokenResult
      >(new RefreshTokenCommand(rawRefreshToken));

      setRefreshCookie(
        res,
        result.rawRefreshToken,
        this.tokenService.getRefreshExpiresInMs(),
        this.isProduction,
      );

      return {
        accessToken: result.accessToken,
        expiresInSeconds: result.expiresInSeconds,
      };
    } catch (error) {
      if (
        error instanceof DomainError &&
        (error.statusCode === 401 || error.statusCode === 403)
      ) {
        clearRefreshCookie(res, this.isProduction);
      }
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ResponseMessage(AUTH_MESSAGES.LOGOUT_SUCCESS)
  @ApiOperation({ summary: 'Đăng xuất phiên hiện tại và xóa cookie' })
  async logout(
    @CurrentUser('id') userId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<null> {
    const rawRefreshToken = readRefreshCookie(req);
    await this.commandBus.execute(new LogoutCommand(userId, rawRefreshToken));
    clearRefreshCookie(res, this.isProduction);
    return null;
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle(AUTH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.FORGOT_PASSWORD_SUCCESS)
  @ApiOperation({ summary: 'Yêu cầu gửi mã OTP đặt lại mật khẩu qua email' })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
  ): Promise<ForgotPasswordResult> {
    return this.commandBus.execute(new ForgotPasswordCommand(dto.email));
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Throttle(AUTH_THROTTLE_OPTIONS)
  @ResponseMessage(AUTH_MESSAGES.RESET_PASSWORD_SUCCESS)
  @ApiOperation({
    summary:
      'Đặt lại mật khẩu bằng OTP và thu hồi toàn bộ phiên đang hoạt động',
  })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<null> {
    return this.commandBus.execute(
      new ResetPasswordCommand(dto.email, dto.otpCode, dto.newPassword),
    );
  }
}
