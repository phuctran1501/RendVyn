import { isAxiosError } from 'axios';
import type { ApiErrorBody } from '@/api/types';

export const ERROR_CODE = {
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  EMAIL_ALREADY_VERIFIED: 'EMAIL_ALREADY_VERIFIED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  OTP_INVALID: 'OTP_INVALID',
  OTP_EXPIRED: 'OTP_EXPIRED',
  OTP_MAX_ATTEMPTS: 'OTP_MAX_ATTEMPTS',
  OTP_COOLDOWN_ACTIVE: 'OTP_COOLDOWN_ACTIVE',
  MAIL_DELIVERY_FAILED: 'MAIL_DELIVERY_FAILED',
} as const;

const NETWORK_MESSAGE =
  'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.';
const UNKNOWN_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export function getErrorStatus(error: unknown) {
  return isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorCode(error: unknown) {
  return isAxiosError<ApiErrorBody>(error)
    ? error.response?.data?.errorCode
    : undefined;
}

/** Ưu tiên nguyên văn message từ BE, chỉ tự viết khi BE không trả được message. */
export function getErrorMessage(error: unknown) {
  if (!isAxiosError<ApiErrorBody>(error)) return UNKNOWN_MESSAGE;
  if (!error.response) return NETWORK_MESSAGE;
  return error.response.data?.message || UNKNOWN_MESSAGE;
}
