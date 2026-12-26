import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import {
  PUBLIC_IMAGE_FOLDERS,
  type PublicImageFolder,
  STORAGE_MESSAGES,
} from '../../domain/storage.constants';

export class UploadPublicImageDto {
  @ApiPropertyOptional({
    enum: PUBLIC_IMAGE_FOLDERS,
    default: 'products',
    description: 'Thư mục lưu ảnh công khai',
  })
  @IsOptional()
  @IsIn(PUBLIC_IMAGE_FOLDERS, { message: STORAGE_MESSAGES.INVALID_FOLDER })
  folder?: PublicImageFolder;
}
