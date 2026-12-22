import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsUUID } from 'class-validator';
import {
  CATALOG_LIMITS,
  CATALOG_MESSAGES,
} from '../../domain/catalog.constants';

/**
 * "a, B,,a" hoặc `?ids=a&ids=B` -> ["a", "b"]: tách dấu phẩy, bỏ khoảng trắng,
 * đưa về chữ thường (UUID không phân biệt hoa thường), bỏ rỗng và trùng.
 */
function splitIds({ value }: { value: unknown }): unknown {
  const parts = typeof value === 'string' ? [value] : value;
  if (
    !Array.isArray(parts) ||
    !parts.every((part) => typeof part === 'string')
  ) {
    return value;
  }
  const ids = parts
    .flatMap((part) => part.split(','))
    .map((id) => id.trim().toLowerCase())
    .filter((id) => id.length > 0);
  return [...new Set(ids)];
}

export class CompareProductsQueryDto {
  @ApiProperty({
    type: String,
    example: 'uuid-1,uuid-2',
    description: 'Từ 2 đến 4 UUID sản phẩm, cách nhau bởi dấu phẩy',
  })
  @Transform(splitIds)
  @IsArray({ message: CATALOG_MESSAGES.COMPARE_IDS_INVALID })
  @ArrayMinSize(CATALOG_LIMITS.COMPARE_MIN_ITEMS, {
    message: CATALOG_MESSAGES.COMPARE_IDS_INVALID,
  })
  @ArrayMaxSize(CATALOG_LIMITS.COMPARE_MAX_ITEMS, {
    message: CATALOG_MESSAGES.COMPARE_IDS_INVALID,
  })
  @IsUUID('all', {
    each: true,
    message: CATALOG_MESSAGES.COMPARE_IDS_INVALID,
  })
  ids!: string[];
}
