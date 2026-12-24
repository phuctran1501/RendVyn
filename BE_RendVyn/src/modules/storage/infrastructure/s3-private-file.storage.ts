import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import {
  IPrivateFileStorage,
  UploadPrivateFileInput,
  UploadPrivateFileOutput,
} from '../domain/private-file-storage.interface';
import {
  IPublicObjectStorage,
  UploadPublicObjectInput,
  UploadPublicObjectOutput,
} from '../domain/public-object-storage.interface';
import { STORAGE_ENV_KEYS } from '../domain/storage.constants';
import {
  PrivateFileNotFoundError,
  StorageProviderError,
} from '../domain/storage.errors';
import { getExtensionForMimeType } from './file-signature.helper';

function isS3NotFoundError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const err = error as {
    name?: string;
    $metadata?: { httpStatusCode?: number };
  };
  return (
    err.name === 'NoSuchKey' ||
    err.name === 'NotFound' ||
    err.$metadata?.httpStatusCode === 404
  );
}

/**
 * Adapter lưu trữ chuẩn S3-compatible (mặc định Supabase Storage theo ADR-0015,
 * tương thích Backblaze B2 / Cloudflare R2 / MinIO khi đổi biến môi trường S3_*):
 * - S3_PRIVATE_BUCKET: PrivateFile & ảnh quét tạm prefix `scan-images/`
 * - S3_PUBLIC_BUCKET: mô hình 3D `.glb`/`.gltf` cho T-15
 */
@Injectable()
export class S3PrivateFileStorage
  implements IPrivateFileStorage, IPublicObjectStorage
{
  private readonly logger = new Logger(S3PrivateFileStorage.name);
  private readonly s3Client: S3Client;
  private readonly privateBucket: string;
  private readonly publicBucket: string;
  private readonly publicUrlBase: string;

  constructor(private readonly configService: ConfigService) {
    const endpoint =
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_ENDPOINT)?.trim() ||
      undefined;
    const region =
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_REGION)?.trim() ||
      'ap-southeast-1';
    const accessKeyId =
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_ACCESS_KEY_ID) ?? '';
    const secretAccessKey =
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_SECRET_ACCESS_KEY) ??
      '';
    const forcePathStyle =
      (
        this.configService.get<string>(STORAGE_ENV_KEYS.S3_FORCE_PATH_STYLE) ??
        'true'
      )
        .trim()
        .toLowerCase() !== 'false';

    this.privateBucket =
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_PRIVATE_BUCKET) ?? '';
    this.publicBucket =
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_PUBLIC_BUCKET) ?? '';
    this.publicUrlBase = (
      this.configService.get<string>(STORAGE_ENV_KEYS.S3_PUBLIC_URL) ?? ''
    ).replace(/\/+$/, '');

    this.s3Client = new S3Client({
      region,
      endpoint,
      forcePathStyle,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async upload(input: UploadPrivateFileInput): Promise<UploadPrivateFileOutput>;
  async upload(
    input: UploadPublicObjectInput,
  ): Promise<UploadPublicObjectOutput>;
  async upload(
    input: UploadPrivateFileInput | UploadPublicObjectInput,
  ): Promise<UploadPrivateFileOutput | UploadPublicObjectOutput> {
    if ('prefix' in input) {
      const extension = getExtensionForMimeType(input.mimeType);
      const sanitizedPrefix = input.prefix
        .replaceAll('\\', '/')
        .replace(/^\/+|\/+$/g, '');
      const storageKey = `${sanitizedPrefix}/${randomUUID()}.${extension}`;

      try {
        await this.s3Client.send(
          new PutObjectCommand({
            Bucket: this.privateBucket,
            Key: storageKey,
            Body: input.buffer,
            ContentType: input.mimeType,
          }),
        );
        return {
          storageKey,
          sizeBytes: input.buffer.length,
        };
      } catch (error) {
        this.logger.error(
          `S3 private upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        throw new StorageProviderError();
      }
    }

    const sanitizedKey = input.key.replace(/^\/+/, '');
    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.publicBucket,
          Key: sanitizedKey,
          Body: input.buffer,
          ContentType: input.contentType,
        }),
      );
      return {
        url: `${this.publicUrlBase}/${sanitizedKey}`,
        key: sanitizedKey,
        sizeBytes: input.buffer.length,
      };
    } catch (error) {
      this.logger.error(
        `S3 public object upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }

  async getSignedUrl(
    storageKey: string,
    expiresInSeconds: number,
  ): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.privateBucket,
        Key: storageKey,
      });
      return await getSignedUrl(this.s3Client, command, {
        expiresIn: expiresInSeconds,
      });
    } catch (error) {
      this.logger.error(
        `S3 presigned URL failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }

  async getStream(storageKey: string): Promise<Readable> {
    try {
      const response = await this.s3Client.send(
        new GetObjectCommand({
          Bucket: this.privateBucket,
          Key: storageKey,
        }),
      );
      if (!response.Body || !(response.Body instanceof Readable)) {
        throw new PrivateFileNotFoundError();
      }
      return response.Body;
    } catch (error) {
      if (error instanceof PrivateFileNotFoundError) {
        throw error;
      }
      if (isS3NotFoundError(error)) {
        throw new PrivateFileNotFoundError();
      }
      this.logger.error(
        `S3 getStream failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }

  async delete(storageKey: string): Promise<void> {
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.privateBucket,
          Key: storageKey,
        }),
      );
    } catch (error) {
      this.logger.error(
        `S3 delete failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }

  async deletePublicObject(key: string): Promise<void> {
    const sanitizedKey = key.replaceAll('\\', '/').replace(/^\/+/, '');
    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.publicBucket,
          Key: sanitizedKey,
        }),
      );
    } catch (error) {
      this.logger.error(
        `S3 public object delete failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }

  async deleteByPrefix(prefix: string): Promise<number> {
    const cleanedPrefix = prefix
      .replaceAll('\\', '/')
      .replace(/^\/+|\/+$/g, '');
    const normalizedPrefix = cleanedPrefix ? `${cleanedPrefix}/` : '';
    let continuationToken: string | undefined;
    let deletedCount = 0;

    try {
      do {
        const listed = await this.s3Client.send(
          new ListObjectsV2Command({
            Bucket: this.privateBucket,
            Prefix: normalizedPrefix,
            ContinuationToken: continuationToken,
          }),
        );

        const keys = (listed.Contents ?? [])
          .map((item) => item.Key)
          .filter((key): key is string => Boolean(key));

        if (keys.length > 0) {
          const deleteResult = await this.s3Client.send(
            new DeleteObjectsCommand({
              Bucket: this.privateBucket,
              Delete: {
                Objects: keys.map((key) => ({ Key: key })),
                Quiet: true,
              },
            }),
          );
          const failedErrors = deleteResult.Errors ?? [];
          deletedCount += keys.length - failedErrors.length;
          if (failedErrors.length > 0) {
            const failedKeys = failedErrors
              .map((entry) => entry.Key ?? '<unknown>')
              .join(', ');
            this.logger.error(
              `S3 deleteByPrefix partial failure for keys: ${failedKeys}`,
            );
            throw new StorageProviderError();
          }
        }

        continuationToken = listed.IsTruncated
          ? listed.NextContinuationToken
          : undefined;
      } while (continuationToken);

      return deletedCount;
    } catch (error) {
      if (error instanceof StorageProviderError) {
        throw error;
      }
      this.logger.error(
        `S3 deleteByPrefix failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw new StorageProviderError();
    }
  }
}
