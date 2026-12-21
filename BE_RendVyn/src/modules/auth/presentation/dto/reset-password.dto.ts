import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { normalizeEmail } from '../../application/otp.helper';
import { AUTH_VALIDATION } from '../../domain/auth.constants';

export class ResetPasswordDto {
  @ApiProperty({ example: 'nguyen.an@example.com' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '739104' })
  @IsString()
  @Matches(AUTH_VALIDATION.OTP_CODE_PATTERN, {
    message: 'Mã OTP phải gồm đúng 6 chữ số',
  })
  otpCode!: string;

  @ApiProperty({ example: 'NewStrongPassword456!' })
  @IsString()
  @MinLength(AUTH_VALIDATION.PASSWORD_MIN_LENGTH)
  @MaxLength(AUTH_VALIDATION.PASSWORD_MAX_LENGTH)
  @Matches(AUTH_VALIDATION.PASSWORD_STRENGTH_PATTERN, {
    message: 'Mật khẩu phải gồm chữ hoa, chữ thường và chữ số',
  })
  newPassword!: string;
}
