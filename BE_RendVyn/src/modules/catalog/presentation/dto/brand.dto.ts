import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { CATALOG_LIMITS } from '../../domain/catalog.constants';
import { trimString } from './transform.helpers';

const LOGO_URL_OPTIONS = { protocols: ['https'], require_protocol: true };

export class CreateBrandDto {
  @ApiProperty({ example: 'Baya Studio' })
  @Transform(trimString)
  @IsString()
  @MinLength(CATALOG_LIMITS.NAME_MIN_LENGTH)
  @MaxLength(CATALOG_LIMITS.NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({
    example: 'https://res.cloudinary.com/demo/image/upload/brand.webp',
    nullable: true,
  })
  @IsOptional()
  @IsUrl(LOGO_URL_OPTIONS)
  @MaxLength(CATALOG_LIMITS.LOGO_URL_MAX_LENGTH)
  logoUrl?: string | null;
}

export class UpdateBrandDto {
  @ApiPropertyOptional({ example: 'Baya Studio' })
  @ValidateIf((dto: UpdateBrandDto) => dto.name !== undefined)
  @Transform(trimString)
  @IsString()
  @MinLength(CATALOG_LIMITS.NAME_MIN_LENGTH)
  @MaxLength(CATALOG_LIMITS.NAME_MAX_LENGTH)
  name?: string;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Truyền null để xóa logo',
  })
  @IsOptional()
  @IsUrl(LOGO_URL_OPTIONS)
  @MaxLength(CATALOG_LIMITS.LOGO_URL_MAX_LENGTH)
  logoUrl?: string | null;
}
