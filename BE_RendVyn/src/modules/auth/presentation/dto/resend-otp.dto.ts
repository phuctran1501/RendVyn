import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsEnum } from 'class-validator';
import { OtpPurpose } from '../../../../shared/domain/otp-purpose.enum';
import { normalizeEmail } from '../../application/otp.helper';

export class ResendOtpDto {
  @ApiProperty({ example: 'nguyen.an@example.com' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;

  @ApiProperty({ enum: OtpPurpose, example: OtpPurpose.VERIFY_EMAIL })
  @IsEnum(OtpPurpose)
  purpose!: OtpPurpose;
}
