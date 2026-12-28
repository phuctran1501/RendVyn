import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import {
  USERS_LIMITS,
  USERS_MESSAGES,
  USERS_PATTERNS,
} from '../../domain/users.constants';

export class UpdateAddressDto {
  @ApiPropertyOptional({ example: 'Nguyễn Văn An' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(USERS_LIMITS.RECIPIENT_NAME_MIN)
  @MaxLength(USERS_LIMITS.RECIPIENT_NAME_MAX)
  recipientName?: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(USERS_PATTERNS.VIETNAM_PHONE, {
    message: USERS_MESSAGES.PHONE_INVALID,
  })
  phone?: string;

  @ApiPropertyOptional({ example: '79' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(USERS_LIMITS.PROVINCE_CODE_MIN)
  @MaxLength(USERS_LIMITS.PROVINCE_CODE_MAX)
  provinceCode?: string;

  @ApiPropertyOptional({ example: null, nullable: true })
  @IsOptional()
  @ValidateIf((_, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(USERS_LIMITS.DISTRICT_NAME_MAX)
  districtName?: string | null;

  @ApiPropertyOptional({ example: 'Phường Bến Nghé' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(USERS_LIMITS.WARD_NAME_MIN)
  @MaxLength(USERS_LIMITS.WARD_NAME_MAX)
  wardName?: string;

  @ApiPropertyOptional({ example: '123 Lê Lợi' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(USERS_LIMITS.STREET_ADDRESS_MIN)
  @MaxLength(USERS_LIMITS.STREET_ADDRESS_MAX)
  streetAddress?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
