import { Role } from '../../../shared/domain/role.enum';

/**
 * Token DI cho dịch vụ phát và xác minh token.
 */
export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');

export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: Role[];
}

/**
 * Port tạo/xác minh Access Token JWT và băm giá trị nhạy cảm (OTP, Refresh Token).
 */
export interface ITokenService {
  signAccessToken(payload: AccessTokenPayload): Promise<string>;
  verifyAccessToken(token: string): Promise<AccessTokenPayload>;
  generateRefreshToken(): string;
  hashOpaqueValue(value: string): string;
  getAccessExpiresInSeconds(): number;
  getRefreshExpiresInMs(): number;
  getOtpExpiresInSeconds(): number;
  getOtpMaxAttempts(): number;
  getOtpResendCooldownSeconds(): number;
}
