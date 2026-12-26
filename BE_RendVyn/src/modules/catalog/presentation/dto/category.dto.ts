import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { CATALOG_LIMITS } from '../../domain/catalog.constants';
import {
  emptyToUndefined,
  lowerCaseString,
  trimString,
} from './transform.helpers';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Sofa & Ghế thư giãn' })
  @Transform(trimString)
  @IsString()
  @MinLength(CATALOG_LIMITS.NAME_MIN_LENGTH)
  @MaxLength(CATALOG_LIMITS.NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({
    example: 'sofa-ghe-thu-gian',
    description: 'Bỏ trống thì tự sinh từ tên',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(CATALOG_LIMITS.SLUG_MAX_LENGTH)
  @Matches(CATALOG_LIMITS.SLUG_PATTERN, {
    message: 'slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang',
  })
  slug?: string;

  @ApiPropertyOptional({ example: null, nullable: true, format: 'uuid' })
  @IsOptional()
  @Transform(lowerCaseString)
  @IsUUID()
  parentId?: string | null;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Sofa' })
  @ValidateIf((dto: UpdateCategoryDto) => dto.name !== undefined)
  @Transform(trimString)
  @IsString()
  @MinLength(CATALOG_LIMITS.NAME_MIN_LENGTH)
  @MaxLength(CATALOG_LIMITS.NAME_MAX_LENGTH)
  name?: string;

  @ApiPropertyOptional({
    nullable: true,
    format: 'uuid',
    description: 'Truyền null để đưa về danh mục gốc',
  })
  @IsOptional()
  @Transform(lowerCaseString)
  @IsUUID()
  parentId?: string | null;

  @ApiPropertyOptional({ example: true })
  @ValidateIf((dto: UpdateCategoryDto) => dto.isActive !== undefined)
  @IsBoolean()
  isActive?: boolean;
}

export class ListCategoriesQueryDto {
  @ApiPropertyOptional({
    example: false,
    description: 'Chỉ có hiệu lực với ADMIN',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  includeInactive?: boolean;
}
