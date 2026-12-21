import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { normalizeEmail } from '../../application/otp.helper';
import { AUTH_VALIDATION } from '../../domain/auth.constants';

export class RegisterDto {
  @ApiProperty({ example: 'nguyen.an@example.com' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsString()
  @MinLength(AUTH_VALIDATION.PASSWORD_MIN_LENGTH)
  @MaxLength(AUTH_VALIDATION.PASSWORD_MAX_LENGTH)
  @Matches(AUTH_VALIDATION.PASSWORD_STRENGTH_PATTERN, {
    message: 'Mật khẩu phải gồm chữ hoa, chữ thường và chữ số',
  })
  password!: string;

  @ApiProperty({ example: 'Nguyễn Văn An' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(AUTH_VALIDATION.FULL_NAME_MIN_LENGTH)
  @MaxLength(AUTH_VALIDATION.FULL_NAME_MAX_LENGTH)
  fullName!: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(AUTH_VALIDATION.VIETNAM_PHONE_PATTERN, {
    message: 'Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0',
  })
  phone?: string;
}
