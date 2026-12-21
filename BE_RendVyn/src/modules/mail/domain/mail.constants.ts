/**
 * Tên biến môi trường cấu hình module mail.
 */
export const MAIL_ENV_KEYS = {
  HOST: 'MAIL_HOST',
  PORT: 'MAIL_PORT',
  SECURE: 'MAIL_SECURE',
  USER: 'MAIL_USER',
  PASS: 'MAIL_PASS',
  FROM: 'MAIL_FROM',
} as const;

/**
 * Giá trị mặc định khi biến môi trường chưa được khai báo (môi trường dev/Mailpit).
 */
export const MAIL_DEFAULTS = {
  HOST: 'localhost',
  PORT: 1025,
  SECURE: false,
  FROM: 'no-reply@rendvyn.local',
} as const;

/**
 * Thông điệp log kỹ thuật của module mail (không chứa OTP hay dữ liệu nhạy cảm).
 */
export const MAIL_LOG_MESSAGES = {
  UNKNOWN_SMTP_ERROR: 'Unknown SMTP error',
  SEND_OTP_FAILED: (purpose: string, reason: string) =>
    `Gửi email OTP thất bại (purpose=${purpose}): ${reason}`,
} as const;
