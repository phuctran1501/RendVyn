import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse, CurrentUser } from '@/api/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  fullName: string;
  phone?: string;
}

export type OtpPurpose = 'VERIFY_EMAIL' | 'RESET_PASSWORD';

interface LoginResult {
  accessToken: string;
  expiresInSeconds: number;
  user: CurrentUser;
}

// Refresh token nằm trong cookie httpOnly, không có trong body (ADR-0014).
export const authApi = {
  register: (payload: RegisterPayload) =>
    axiosClient.post<
      never,
      ApiResponse<{
        userId: string;
        email: string;
        otpExpiresInSeconds: number;
      }>
    >('/auth/register', payload),

  verifyEmail: (payload: { email: string; otpCode: string }) =>
    axiosClient.post<never, ApiResponse<{ verified: boolean }>>(
      '/auth/verify-email',
      payload,
    ),

  resendOtp: (payload: { email: string; purpose: OtpPurpose }) =>
    axiosClient.post<
      never,
      ApiResponse<{ otpExpiresInSeconds: number; cooldownSeconds: number }>
    >('/auth/resend-otp', payload),

  login: (payload: LoginPayload) =>
    axiosClient.post<never, ApiResponse<LoginResult>>('/auth/login', payload),

  logout: () => axiosClient.post<never, ApiResponse<null>>('/auth/logout'),

  forgotPassword: (payload: { email: string }) =>
    axiosClient.post<never, ApiResponse<{ otpExpiresInSeconds: number }>>(
      '/auth/forgot-password',
      payload,
    ),

  resetPassword: (payload: {
    email: string;
    otpCode: string;
    newPassword: string;
  }) =>
    axiosClient.post<never, ApiResponse<null>>('/auth/reset-password', payload),

  getMe: () => axiosClient.get<never, ApiResponse<CurrentUser>>('/users/me'),
};
