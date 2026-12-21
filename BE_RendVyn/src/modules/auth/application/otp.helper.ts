import { randomInt, timingSafeEqual } from 'node:crypto';
import {
  IAuthRepository,
  OtpCodeRecord,
} from '../domain/auth.repository.interface';
import {
  OtpExpiredError,
  OtpInvalidError,
  OtpMaxAttemptsError,
} from '../domain/auth.errors';
import { ITokenService } from '../domain/token-service.interface';
import { OtpPurpose } from '../../../shared/domain/otp-purpose.enum';

/**
 * Chuẩn hóa email về chữ thường và bỏ khoảng trắng thừa.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Sinh mã OTP chỉ gồm chữ số ngẫu nhiên an toàn bằng `crypto.randomInt`.
 */
export function generateNumericOtpCode(length: number): string {
  return String(randomInt(0, 10 ** length)).padStart(length, '0');
}

function hashesMatchConstantTime(expected: string, actual: string): boolean {
  const expectedBuffer = Buffer.from(expected, 'utf8');
  const actualBuffer = Buffer.from(actual, 'utf8');
  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }
  return timingSafeEqual(expectedBuffer, actualBuffer);
}

/**
 * Kiểm tra mã OTP, tăng `attempts` ngoài transaction ghi nghiệp vụ để không bị rollback
 * khi ném lỗi sai mã hoặc vượt quá số lần cho phép.
 */
export async function verifyActiveOtpOrThrow(params: {
  authRepository: IAuthRepository;
  tokenService: ITokenService;
  email: string;
  purpose: OtpPurpose;
  otpCode: string;
  now: Date;
}): Promise<OtpCodeRecord> {
  const { authRepository, tokenService, email, purpose, otpCode, now } = params;
  const latestOtp = await authRepository.findLatestOtp(email, purpose);

  if (!latestOtp || latestOtp.usedAt !== null) {
    throw new OtpInvalidError();
  }

  if (latestOtp.expiresAt.getTime() <= now.getTime()) {
    throw new OtpExpiredError();
  }

  const maxAttempts = tokenService.getOtpMaxAttempts();
  if (latestOtp.attempts >= maxAttempts) {
    await authRepository.markOtpUsed(latestOtp.id, now);
    throw new OtpMaxAttemptsError();
  }

  const candidateHash = tokenService.hashOpaqueValue(otpCode);
  if (!hashesMatchConstantTime(latestOtp.codeHash, candidateHash)) {
    const updated = await authRepository.incrementOtpAttempts(latestOtp.id);
    if (updated.attempts >= maxAttempts) {
      await authRepository.markOtpUsed(latestOtp.id, now);
      throw new OtpMaxAttemptsError();
    }
    throw new OtpInvalidError();
  }

  return latestOtp;
}
