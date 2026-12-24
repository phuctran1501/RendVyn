import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import {
  IPublicImageStorage,
  UploadPublicImageInput,
  UploadPublicImageOutput,
} from '../domain/public-image-storage.interface';
import { STORAGE_ENV_KEYS } from '../domain/storage.constants';
import { StorageProviderError } from '../domain/storage.errors';

/**
 * Adapter lưu ảnh công khai trên Cloudinary (Phase 1: JPEG/PNG/WebP, <= 5 MB).
 */
@Injectable()
export class CloudinaryPublicImageStorage implements IPublicImageStorage {
  private readonly logger = new Logger(CloudinaryPublicImageStorage.name);

  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>(
        STORAGE_ENV_KEYS.CLOUDINARY_CLOUD_NAME,
      ),
      api_key: this.configService.get<string>(
        STORAGE_ENV_KEYS.CLOUDINARY_API_KEY,
      ),
      api_secret: this.configService.get<string>(
        STORAGE_ENV_KEYS.CLOUDINARY_API_SECRET,
      ),
      secure: true,
    });
  }

  async upload(
    input: UploadPublicImageInput,
  ): Promise<UploadPublicImageOutput> {
    try {
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: `rendvyn/${input.folder}`,
            resource_type: 'image',
          },
          (error, uploadResult) => {
            if (error || !uploadResult) {
              reject(
                error instanceof Error
                  ? error
                  : new Error('Cloudinary không trả về kết quả tải lên'),
              );
              return;
            }
            resolve(uploadResult);
          },
        );

        uploadStream.end(input.buffer);
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
        mimeType: input.mimeType,
        sizeBytes: result.bytes ?? input.buffer.length,
      };
    } catch (error) {
      this.logger.error(
        `Cloudinary upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }

  async delete(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (error) {
      this.logger.error(
        `Cloudinary delete failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }
}
