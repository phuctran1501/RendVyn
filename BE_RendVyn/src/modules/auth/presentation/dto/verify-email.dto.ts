import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches } from 'class-validator';
import { normalizeEmail } from '../../application/otp.helper';
import { AUTH_VALIDATION } from '../../domain/auth.constants';

export class VerifyEmailDto {
  @ApiProperty({ example: 'nguyen.an@example.com' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @Matches(AUTH_VALIDATION.OTP_CODE_PATTERN, {
    message: 'Mã OTP phải gồm đúng 6 chữ số',
  })
  otpCode!: string;
}
