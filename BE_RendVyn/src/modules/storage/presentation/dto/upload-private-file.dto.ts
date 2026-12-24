import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsUUID } from 'class-validator';
import {
  PRIVATE_FILE_RESOURCE_TYPES,
  type PrivateFileResourceType,
  STORAGE_MESSAGES,
} from '../../domain/storage.constants';

export class UploadPrivateFileDto {
  @ApiProperty({
    enum: PRIVATE_FILE_RESOURCE_TYPES,
    description: 'Loại tài nguyên riêng tư gắn với tệp',
  })
  @IsIn(PRIVATE_FILE_RESOURCE_TYPES, {
    message: STORAGE_MESSAGES.INVALID_RESOURCE_TYPE,
  })
  resourceType!: PrivateFileResourceType;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'ID bản ghi tài nguyên liên quan (tùy chọn)',
  })
  @IsOptional()
  @IsUUID('4', { message: 'Mã tài nguyên phải là UUID hợp lệ' })
  resourceId?: string;
}
