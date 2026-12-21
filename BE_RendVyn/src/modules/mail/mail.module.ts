import { Module } from '@nestjs/common';
import { MAIL_SENDER } from './application/mail-sender.interface';
import { SmtpMailSender } from './infrastructure/smtp-mail.sender';

@Module({
  providers: [
    {
      provide: MAIL_SENDER,
      useClass: SmtpMailSender,
    },
  ],
  exports: [MAIL_SENDER],
})
export class MailModule {}
