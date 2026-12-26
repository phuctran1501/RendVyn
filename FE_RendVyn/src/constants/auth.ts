import { ROUTES } from '@/constants/routes';

export const AUTH_LIMITS = {
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 100,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 72,
  OTP_LENGTH: 6,
} as const;

export const AUTH_TIMING = {
  OTP_EXPIRES_MINUTES: 5,
  OTP_RESEND_COOLDOWN_SECONDS: 60,
} as const;

export const AUTH_MOTION = {
  EASE_OUT_EXPO: [0.16, 1, 0.3, 1] as const,
  DURATION_FAST: 0.12,
  DURATION_ENTER: 0.24,
  DURATION_EXIT: 0.14,
} as const;

export const AUTH_PATTERNS = {
  PASSWORD_STRENGTH: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
  VIETNAM_PHONE: /^0\d{9}$/,
  OTP_CODE: /^\d{6}$/,
} as const;

export const AUTH_QUERY_PARAMS = {
  STEP: 'step',
  STEP_VERIFY: 'verify',
  EMAIL: 'email',
} as const;

export const AUTH_MESSAGES = {
  EMAIL_INVALID: 'Vui lòng nhập email hợp lệ.',
  FULL_NAME_LENGTH: 'Họ tên cần từ 2 đến 100 ký tự.',
  PHONE_INVALID: 'Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0.',
  PASSWORD_MIN: 'Mật khẩu phải có ít nhất 8 ký tự.',
  PASSWORD_MAX: 'Mật khẩu không được vượt quá 72 ký tự.',
  PASSWORD_STRENGTH: 'Mật khẩu phải gồm chữ hoa, chữ thường và chữ số.',
  CONFIRM_PASSWORD_MISMATCH: 'Mật khẩu xác nhận không khớp.',
  OTP_INVALID_FORMAT: 'Mã OTP gồm 6 chữ số.',
  ACCOUNT_LOCKED: 'Tài khoản của bạn đã bị khóa bởi quản trị viên.',
  RATE_LIMITED: 'Bạn thử quá nhiều lần, vui lòng đợi ít phút.',
  REGISTER_SUCCESS:
    'Đăng ký thành công, vui lòng kiểm tra email để nhập mã OTP xác minh.',
  VERIFY_EMAIL_SUCCESS: 'Xác minh email thành công. Bạn có thể đăng nhập ngay.',
  RESEND_OTP_SUCCESS: 'Đã gửi lại mã OTP qua email.',
  FORGOT_PASSWORD_SENT:
    'Nếu email tồn tại trong hệ thống, mã OTP đặt lại mật khẩu đã được gửi.',
  RESET_PASSWORD_SUCCESS:
    'Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.',
  FORBIDDEN_DESCRIPTION: 'Bạn không có quyền truy cập trang hoặc tài nguyên này.',
  NOT_FOUND_TITLE: 'Không tìm thấy trang',
  NOT_FOUND_DESCRIPTION: 'Đường dẫn không đúng hoặc trang đã bị gỡ.',
} as const;

/** Tạo đường dẫn mở thẳng Bước 2 xác minh OTP email trên trang `/register`. */
export function buildVerifyEmailUrl(email: string) {
  const params = new URLSearchParams({
    [AUTH_QUERY_PARAMS.STEP]: AUTH_QUERY_PARAMS.STEP_VERIFY,
    [AUTH_QUERY_PARAMS.EMAIL]: email.trim().toLowerCase(),
  });
  return `${ROUTES.REGISTER}?${params.toString()}`;
}
