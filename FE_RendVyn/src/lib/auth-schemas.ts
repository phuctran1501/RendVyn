import { z } from 'zod';
import { AUTH_LIMITS, AUTH_MESSAGES, AUTH_PATTERNS } from '@/constants/auth';

const emailField = z
  .string()
  .trim()
  .pipe(z.email({ error: AUTH_MESSAGES.EMAIL_INVALID }));

const strongPasswordField = z
  .string()
  .min(AUTH_LIMITS.PASSWORD_MIN, { error: AUTH_MESSAGES.PASSWORD_MIN })
  .max(AUTH_LIMITS.PASSWORD_MAX, { error: AUTH_MESSAGES.PASSWORD_MAX })
  .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, {
    error: AUTH_MESSAGES.PASSWORD_STRENGTH,
  });

const otpCodeField = z
  .string()
  .trim()
  .regex(AUTH_PATTERNS.OTP_CODE, { error: AUTH_MESSAGES.OTP_INVALID_FORMAT });

/** Schema đăng nhập: chỉ kiểm tra tối thiểu 8 ký tự theo auth-login.md. */
export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(AUTH_LIMITS.PASSWORD_MIN, { error: AUTH_MESSAGES.PASSWORD_MIN }),
});

/** Schema đăng ký: khớp chặt quy tắc mật khẩu và SĐT của BE auth.constants.ts. */
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(AUTH_LIMITS.FULL_NAME_MIN, { error: AUTH_MESSAGES.FULL_NAME_LENGTH })
      .max(AUTH_LIMITS.FULL_NAME_MAX, {
        error: AUTH_MESSAGES.FULL_NAME_LENGTH,
      }),
    email: emailField,
    phone: z
      .string()
      .trim()
      .refine((val) => val === '' || AUTH_PATTERNS.VIETNAM_PHONE.test(val), {
        error: AUTH_MESSAGES.PHONE_INVALID,
      })
      .optional(),
    password: strongPasswordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    error: AUTH_MESSAGES.CONFIRM_PASSWORD_MISMATCH,
  });

export const otpSchema = z.object({
  otpCode: otpCodeField,
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    otpCode: otpCodeField,
    newPassword: strongPasswordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    error: AUTH_MESSAGES.CONFIRM_PASSWORD_MISMATCH,
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type OtpFormValues = z.infer<typeof otpSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
