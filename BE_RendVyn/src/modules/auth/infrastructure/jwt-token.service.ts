import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import {
  AUTH_DEFAULTS,
  AUTH_ENV_KEYS,
  AUTH_MESSAGES,
} from '../domain/auth.constants';
import {
  AccessTokenPayload,
  ITokenService,
} from '../domain/token-service.interface';

const DURATION_MULTIPLIERS_IN_SECONDS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 24 * 60 * 60,
};

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) {
    return fallback;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseDurationToSeconds(raw: string): number {
  const match = raw
    .trim()
    .toLowerCase()
    .match(/^(\d+)([smhd])$/);
  if (!match) {
    throw new Error(AUTH_MESSAGES.INVALID_DURATION_FORMAT(raw));
  }
  const amount = Number(match[1]);
  const unit = match[2];
  return amount * DURATION_MULTIPLIERS_IN_SECONDS[unit];
}

/**
 * Triển khai phát/xác minh JWT Access Token, tạo Refresh Token ngẫu nhiên và băm SHA-256.
 */
@Injectable()
export class JwtTokenService implements ITokenService {
  private readonly accessSecret: string;
  private readonly accessExpiresInSeconds: number;
  private readonly refreshExpiresInMs: number;
  private readonly otpExpiresInSeconds: number;
  private readonly otpMaxAttempts: number;
  private readonly otpResendCooldownSeconds: number;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    const secret = this.configService.get<string>(
      AUTH_ENV_KEYS.JWT_ACCESS_SECRET,
    );
    if (!secret) {
      throw new Error(AUTH_MESSAGES.MISSING_JWT_ACCESS_SECRET);
    }

    this.accessSecret = secret;

    const rawAccessTtl =
      this.configService.get<string>(AUTH_ENV_KEYS.JWT_ACCESS_EXPIRES_IN) ??
      AUTH_DEFAULTS.ACCESS_EXPIRES_IN;
    this.accessExpiresInSeconds = parseDurationToSeconds(rawAccessTtl);

    const rawRefreshTtl =
      this.configService.get<string>(AUTH_ENV_KEYS.JWT_REFRESH_EXPIRES_IN) ??
      AUTH_DEFAULTS.REFRESH_EXPIRES_IN;
    this.refreshExpiresInMs = parseDurationToSeconds(rawRefreshTtl) * 1000;

    const rawOtpTtl =
      this.configService.get<string>(AUTH_ENV_KEYS.OTP_EXPIRES_IN) ??
      AUTH_DEFAULTS.OTP_EXPIRES_IN;
    this.otpExpiresInSeconds = parseDurationToSeconds(rawOtpTtl);

    const rawMaxAttempts = this.configService.get<string>(
      AUTH_ENV_KEYS.OTP_MAX_ATTEMPTS,
    );
    this.otpMaxAttempts = parsePositiveInt(
      rawMaxAttempts,
      AUTH_DEFAULTS.OTP_MAX_ATTEMPTS,
    );

    const rawCooldown = this.configService.get<string>(
      AUTH_ENV_KEYS.OTP_RESEND_COOLDOWN_SECONDS,
    );
    this.otpResendCooldownSeconds = parsePositiveInt(
      rawCooldown,
      AUTH_DEFAULTS.OTP_RESEND_COOLDOWN_SECONDS,
    );
  }

  async signAccessToken(payload: AccessTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: this.accessSecret,
      expiresIn: this.accessExpiresInSeconds,
    });
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    return this.jwtService.verifyAsync<AccessTokenPayload>(token, {
      secret: this.accessSecret,
    });
  }

  generateRefreshToken(): string {
    return randomBytes(AUTH_DEFAULTS.REFRESH_TOKEN_BYTES).toString('base64url');
  }

  hashOpaqueValue(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  getAccessExpiresInSeconds(): number {
    return this.accessExpiresInSeconds;
  }

  getRefreshExpiresInMs(): number {
    return this.refreshExpiresInMs;
  }

  getOtpExpiresInSeconds(): number {
    return this.otpExpiresInSeconds;
  }

  getOtpMaxAttempts(): number {
    return this.otpMaxAttempts;
  }

  getOtpResendCooldownSeconds(): number {
    return this.otpResendCooldownSeconds;
  }
}
