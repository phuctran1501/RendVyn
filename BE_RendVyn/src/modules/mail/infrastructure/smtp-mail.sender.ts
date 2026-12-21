import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';
import {
  IMailSender,
  SendOtpEmailInput,
} from '../application/mail-sender.interface';
import {
  MAIL_DEFAULTS,
  MAIL_ENV_KEYS,
  MAIL_LOG_MESSAGES,
} from '../domain/mail.constants';
import { renderOtpEmail } from '../domain/mail.templates';

/**
 * Adapter gửi email OTP qua SMTP (Mailpit ở môi trường local hoặc SMTP provider).
 */
@Injectable()
export class SmtpMailSender implements IMailSender {
  private readonly logger = new Logger(SmtpMailSender.name);
  private readonly transporter: Transporter;
  private readonly fromAddress: string;

  constructor(private readonly configService: ConfigService) {
    const host =
      this.configService.get<string>(MAIL_ENV_KEYS.HOST) ?? MAIL_DEFAULTS.HOST;
    const rawPort = this.configService.get<string>(MAIL_ENV_KEYS.PORT);
    const parsedPort = rawPort ? Number(rawPort) : Number.NaN;
    const port =
      Number.isInteger(parsedPort) && parsedPort >= 1 && parsedPort <= 65535
        ? parsedPort
        : MAIL_DEFAULTS.PORT;
    const rawSecure = this.configService.get<string>(MAIL_ENV_KEYS.SECURE);
    const secure = rawSecure
      ? rawSecure.trim().toLowerCase() === String(true)
      : MAIL_DEFAULTS.SECURE;
    const user = this.configService.get<string>(MAIL_ENV_KEYS.USER);
    const pass = this.configService.get<string>(MAIL_ENV_KEYS.PASS);

    this.fromAddress =
      this.configService.get<string>(MAIL_ENV_KEYS.FROM) ?? MAIL_DEFAULTS.FROM;

    this.transporter = createTransport({
      host,
      port,
      secure,
      ...(user && pass ? { auth: { user, pass } } : {}),
    });
  }

  async sendOtpEmail(input: SendOtpEmailInput): Promise<void> {
    const content = renderOtpEmail(
      input.purpose,
      input.otpCode,
      input.expiresInMinutes,
    );

    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to: input.to,
        subject: content.subject,
        text: content.text,
        html: content.html,
      });
    } catch (error) {
      const reason =
        error instanceof Error
          ? error.message
          : MAIL_LOG_MESSAGES.UNKNOWN_SMTP_ERROR;
      // Không ghi otpCode hay thông tin nhạy cảm vào log
      this.logger.error(
        MAIL_LOG_MESSAGES.SEND_OTP_FAILED(input.purpose, reason),
      );
      throw error;
    }
  }
}
