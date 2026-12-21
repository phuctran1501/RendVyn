import { OtpPurpose } from '../../../shared/domain/otp-purpose.enum';

/**
 * Token DI cho dịch vụ gửi email nội bộ.
 */
export const MAIL_SENDER = Symbol('MAIL_SENDER');

export interface SendOtpEmailInput {
  to: string;
  purpose: OtpPurpose;
  otpCode: string;
  expiresInMinutes: number;
}

/**
 * Port gửi email OTP để tách biệt tầng Application khỏi Mailpit SMTP hay Resend/Brevo.
 */
export interface IMailSender {
  sendOtpEmail(input: SendOtpEmailInput): Promise<void>;
}
