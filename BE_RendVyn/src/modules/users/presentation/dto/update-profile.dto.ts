import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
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

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Nguyễn Văn Bình' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(USERS_LIMITS.FULL_NAME_MIN)
  @MaxLength(USERS_LIMITS.FULL_NAME_MAX)
  fullName?: string;

  @ApiPropertyOptional({ example: '0912345678', nullable: true })
  @IsOptional()
  @ValidateIf((_, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Matches(USERS_PATTERNS.VIETNAM_PHONE, {
    message: USERS_MESSAGES.PHONE_INVALID,
  })
  phone?: string | null;

  @ApiPropertyOptional({
    example: 'https://res.cloudinary.com/demo/avatar.webp',
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, value: unknown) => value !== null)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(USERS_LIMITS.AVATAR_URL_MAX)
  @Matches(USERS_PATTERNS.HTTP_URL, {
    message: USERS_MESSAGES.AVATAR_URL_INVALID,
  })
  avatarUrl?: string | null;
}
