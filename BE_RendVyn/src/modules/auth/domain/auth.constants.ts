/**
 * Tên biến môi trường cấu hình module auth.
 */
export const AUTH_ENV_KEYS = {
  NODE_ENV: 'NODE_ENV',
  JWT_ACCESS_SECRET: 'JWT_ACCESS_SECRET',
  JWT_ACCESS_EXPIRES_IN: 'JWT_ACCESS_EXPIRES_IN',
  JWT_REFRESH_SECRET: 'JWT_REFRESH_SECRET',
  JWT_REFRESH_EXPIRES_IN: 'JWT_REFRESH_EXPIRES_IN',
  OTP_EXPIRES_IN: 'OTP_EXPIRES_IN',
  OTP_MAX_ATTEMPTS: 'OTP_MAX_ATTEMPTS',
  OTP_RESEND_COOLDOWN_SECONDS: 'OTP_RESEND_COOLDOWN_SECONDS',
  AUTH_THROTTLE_TTL_MS: 'AUTH_THROTTLE_TTL_MS',
  AUTH_THROTTLE_LIMIT: 'AUTH_THROTTLE_LIMIT',
  AUTH_REFRESH_THROTTLE_LIMIT: 'AUTH_REFRESH_THROTTLE_LIMIT',
} as const;

/**
 * Giá trị mặc định cho cấu hình xác thực, OTP và rate limit.
 */
export const AUTH_DEFAULTS = {
  ACCESS_EXPIRES_IN: '15m',
  ACCESS_EXPIRES_IN_SECONDS: 900,
  REFRESH_EXPIRES_IN: '7d',
  REFRESH_EXPIRES_IN_MS: 7 * 24 * 60 * 60 * 1000,
  OTP_EXPIRES_IN: '5m',
  OTP_EXPIRES_IN_SECONDS: 300,
  OTP_LENGTH: 6,
  OTP_MAX_ATTEMPTS: 5,
  OTP_RESEND_COOLDOWN_SECONDS: 60,
  BCRYPT_SALT_ROUNDS: 10,
  REFRESH_TOKEN_BYTES: 48,
  THROTTLE_TTL_MS: 60000,
  THROTTLE_LIMIT: 10,
  REFRESH_THROTTLE_LIMIT: 30,
} as const;

/**
 * Cấu hình cookie Refresh Token theo ADR-0014.
 */
export const AUTH_COOKIE = {
  NAME: 'rendvyn_refresh_token',
  PATH: '/api/auth',
  SAME_SITE: 'strict',
  PRODUCTION_ENV: 'production',
} as const;

/**
 * Ràng buộc độ dài và biểu thức chính quy validate cho module auth.
 */
export const AUTH_VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 72,
  FULL_NAME_MIN_LENGTH: 2,
  FULL_NAME_MAX_LENGTH: 100,
  OTP_CODE_PATTERN: /^\d{6}$/,
  PASSWORD_STRENGTH_PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
  VIETNAM_PHONE_PATTERN: /^0\d{9}$/,
} as const;

/**
 * Mã lỗi nghiệp vụ chuẩn khớp docs/api-spec/modules/auth.md.
 */
export const AUTH_ERROR_CODES = {
  EMAIL_ALREADY_EXISTS: 'EMAIL_ALREADY_EXISTS',
  OTP_INVALID: 'OTP_INVALID',
  OTP_EXPIRED: 'OTP_EXPIRED',
  OTP_MAX_ATTEMPTS: 'OTP_MAX_ATTEMPTS',
  OTP_COOLDOWN_ACTIVE: 'OTP_COOLDOWN_ACTIVE',
  EMAIL_ALREADY_VERIFIED: 'EMAIL_ALREADY_VERIFIED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  REFRESH_TOKEN_INVALID: 'REFRESH_TOKEN_INVALID',
  REFRESH_TOKEN_EXPIRED: 'REFRESH_TOKEN_EXPIRED',
  MAIL_DELIVERY_FAILED: 'MAIL_DELIVERY_FAILED',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
} as const;

/**
 * Thông báo trả về cho người dùng và lỗi nghiệp vụ (tiếng Việt có dấu, khớp auth.md).
 */
export const AUTH_MESSAGES = {
  REGISTER_SUCCESS:
    'Đăng ký thành công, vui lòng kiểm tra email để nhập mã OTP xác minh',
  VERIFY_EMAIL_SUCCESS: 'Xác minh email thành công',
  RESEND_OTP_SUCCESS: 'Đã gửi lại mã OTP qua email',
  LOGIN_SUCCESS: 'Đăng nhập thành công',
  REFRESH_SUCCESS: 'Làm mới phiên đăng nhập thành công',
  LOGOUT_SUCCESS: 'Đăng xuất thành công',
  FORGOT_PASSWORD_SUCCESS:
    'Nếu email tồn tại trong hệ thống, mã OTP đặt lại mật khẩu đã được gửi',
  RESET_PASSWORD_SUCCESS: 'Đặt lại mật khẩu thành công, vui lòng đăng nhập lại',

  EMAIL_ALREADY_EXISTS: 'Email đã được sử dụng',
  OTP_INVALID: 'Mã OTP không hợp lệ',
  OTP_EXPIRED: 'Mã OTP đã hết hạn',
  OTP_MAX_ATTEMPTS:
    'Bạn đã nhập sai mã OTP quá số lần cho phép, vui lòng gửi lại mã mới',
  OTP_COOLDOWN_ACTIVE: (seconds: number) =>
    `Vui lòng chờ ${seconds} giây trước khi yêu cầu gửi lại mã OTP`,
  EMAIL_ALREADY_VERIFIED: 'Email đã được xác minh trước đó',
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng',
  EMAIL_NOT_VERIFIED: 'Vui lòng xác minh email trước khi đăng nhập',
  ACCOUNT_LOCKED: 'Tài khoản của bạn đã bị khóa',
  REFRESH_TOKEN_INVALID: 'Phiên đăng nhập không hợp lệ',
  REFRESH_TOKEN_EXPIRED: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
  MAIL_DELIVERY_FAILED: 'Không thể gửi email OTP lúc này, vui lòng thử lại sau',
  USER_NOT_FOUND: 'Không tìm thấy tài khoản với email này',
  UNAUTHORIZED: 'Vui lòng đăng nhập để tiếp tục',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này',

  MISSING_JWT_ACCESS_SECRET: 'Thiếu cấu hình biến môi trường JWT_ACCESS_SECRET',
  INVALID_DURATION_FORMAT: (value: string) =>
    `Định dạng thời lượng không hợp lệ: ${value}`,
} as const;

/**
 * Thông điệp log kỹ thuật của module auth (không chứa mật khẩu, OTP hay token).
 */
export const AUTH_LOG_MESSAGES = {
  REFRESH_TOKEN_REUSE_DETECTED: (userId: string) =>
    `Phát hiện dùng lại Refresh Token đã thu hồi, thu hồi toàn bộ phiên (userId=${userId})`,
} as const;
