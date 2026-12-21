import { OtpPurpose } from '../../../shared/domain/otp-purpose.enum';

export interface OtpEmailTemplate {
  subject: string;
  heading: string;
  instruction: string;
}

export interface RenderedEmailContent {
  subject: string;
  text: string;
  html: string;
}

const MAIL_BRAND_NAME = 'RendVyn';
const MAIL_FOOTER_NOTE =
  'Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.';

/**
 * Nội dung mẫu tập trung cho từng loại email OTP.
 */
export const OTP_EMAIL_TEMPLATES: Record<OtpPurpose, OtpEmailTemplate> = {
  [OtpPurpose.VERIFY_EMAIL]: {
    subject: `${MAIL_BRAND_NAME} - Mã OTP xác minh email`,
    heading: 'Xác minh địa chỉ email của bạn',
    instruction: `Cảm ơn bạn đã đăng ký tài khoản ${MAIL_BRAND_NAME}. Vui lòng nhập mã OTP bên dưới để hoàn tất xác minh email:`,
  },
  [OtpPurpose.RESET_PASSWORD]: {
    subject: `${MAIL_BRAND_NAME} - Mã OTP đặt lại mật khẩu`,
    heading: 'Yêu cầu đặt lại mật khẩu',
    instruction: `Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản ${MAIL_BRAND_NAME} của bạn. Vui lòng nhập mã OTP bên dưới:`,
  },
};

/**
 * Kết xuất nội dung plain-text và HTML từ mẫu OTP tập trung.
 */
export function renderOtpEmail(
  purpose: OtpPurpose,
  otpCode: string,
  expiresInMinutes: number,
): RenderedEmailContent {
  const template = OTP_EMAIL_TEMPLATES[purpose];

  const text = [
    template.heading,
    '',
    template.instruction,
    `Mã OTP của bạn: ${otpCode}`,
    `Mã có hiệu lực trong ${expiresInMinutes} phút.`,
    '',
    MAIL_FOOTER_NOTE,
    `Đội ngũ ${MAIL_BRAND_NAME}`,
  ].join('\n');

  const html = [
    '<div style="font-family: Arial, sans-serif; line-height: 1.5; color: #18181b;">',
    `<h2 style="margin: 0 0 12px;">${template.heading}</h2>`,
    `<p style="margin: 0 0 12px;">${template.instruction}</p>`,
    '<p style="margin: 16px 0; font-size: 28px; font-weight: 700; letter-spacing: 6px;">',
    otpCode,
    '</p>',
    `<p style="margin: 0 0 12px;">Mã có hiệu lực trong <strong>${expiresInMinutes} phút</strong>.</p>`,
    `<p style="margin: 16px 0 0; font-size: 13px; color: #52525b;">${MAIL_FOOTER_NOTE}</p>`,
    '</div>',
  ].join('');

  return {
    subject: template.subject,
    text,
    html,
  };
}
