import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  CATALOG_LIMITS,
  PRODUCT_SORTS,
  type ProductSort,
} from '../../domain/catalog.constants';
import { emptyToUndefined, toOptionalNumber } from './transform.helpers';

export class ListProductsQueryDto {
  @ApiPropertyOptional({ default: CATALOG_LIMITS.DEFAULT_PAGE, minimum: 1 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    default: CATALOG_LIMITS.DEFAULT_LIMIT,
    minimum: 1,
    maximum: CATALOG_LIMITS.MAX_LIMIT,
  })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  @Max(CATALOG_LIMITS.MAX_LIMIT)
  limit?: number;

  @ApiPropertyOptional({ example: 'sofa gỗ' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(CATALOG_LIMITS.QUERY_MAX_LENGTH)
  q?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUUID()
  brandId?: string;

  @ApiPropertyOptional({ example: 'noi-that-bac-au' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(CATALOG_LIMITS.SLUG_MAX_LENGTH)
  shopSlug?: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(0)
  minPriceVnd?: number;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(0)
  maxPriceVnd?: number;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  maxWidthCm?: number;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  maxDepthCm?: number;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  maxHeightCm?: number;

  @ApiPropertyOptional({ example: 'scandinavian' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(CATALOG_LIMITS.STYLE_TAG_MAX_LENGTH)
  styleTag?: string;

  @ApiPropertyOptional({ enum: PRODUCT_SORTS, default: 'newest' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(PRODUCT_SORTS)
  sort?: ProductSort;
}
