import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsUUID } from 'class-validator';
import {
  CATALOG_LIMITS,
  CATALOG_MESSAGES,
} from '../../domain/catalog.constants';

/** "a, b,,a" -> ["a", "b"]: tách dấu phẩy, bỏ khoảng trắng, bỏ rỗng và trùng. */
function splitIds({ value }: { value: unknown }): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  const ids = value
    .split(',')
    .map((id) => id.trim())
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
