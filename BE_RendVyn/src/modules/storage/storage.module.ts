import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UploadPrivateFileHandler } from './application/commands/upload-private-file.command';
import { UploadPublicImageHandler } from './application/commands/upload-public-image.command';
import { GetPrivateFileAccessHandler } from './application/queries/get-private-file-access.query';
import {
  IPublicObjectStorage,
  UploadPublicObjectInput,
} from './domain/public-object-storage.interface';
import {
  DEFAULT_STORAGE_DRIVER,
  PRIVATE_FILE_REPOSITORY,
  PRIVATE_FILE_STORAGE,
  PUBLIC_IMAGE_STORAGE,
  PUBLIC_OBJECT_STORAGE,
  STORAGE_ENV_KEYS,
} from './domain/storage.constants';
import { CloudinaryPublicImageStorage } from './infrastructure/cloudinary-public-image.storage';
import { LocalStorageAdapter } from './infrastructure/local-storage.adapter';
import { PrismaPrivateFileRepository } from './infrastructure/prisma-private-file.repository';
import { S3PrivateFileStorage } from './infrastructure/s3-private-file.storage';
import { StorageController } from './presentation/storage.controller';

function isLocalDriver(configService: ConfigService): boolean {
  const raw =
    configService.get<string>(STORAGE_ENV_KEYS.DRIVER) ??
    DEFAULT_STORAGE_DRIVER;
  return raw.trim().toLowerCase() === 'local';
}

const COMMAND_HANDLERS = [UploadPublicImageHandler, UploadPrivateFileHandler];
const QUERY_HANDLERS = [GetPrivateFileAccessHandler];

@Module({
  controllers: [StorageController],
  providers: [
    ...COMMAND_HANDLERS,
    ...QUERY_HANDLERS,
    LocalStorageAdapter,
    {
      provide: PUBLIC_IMAGE_STORAGE,
      inject: [ConfigService, LocalStorageAdapter],
      useFactory: (
        configService: ConfigService,
        localAdapter: LocalStorageAdapter,
      ) =>
        isLocalDriver(configService)
          ? localAdapter
          : new CloudinaryPublicImageStorage(configService),
    },
    {
      provide: S3PrivateFileStorage,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        isLocalDriver(configService)
          ? null
          : new S3PrivateFileStorage(configService),
    },
    {
      provide: PRIVATE_FILE_STORAGE,
      inject: [ConfigService, LocalStorageAdapter, S3PrivateFileStorage],
      useFactory: (
        configService: ConfigService,
        localAdapter: LocalStorageAdapter,
        s3Adapter: S3PrivateFileStorage | null,
      ) =>
        isLocalDriver(configService) || !s3Adapter ? localAdapter : s3Adapter,
    },
    {
      provide: PUBLIC_OBJECT_STORAGE,
      inject: [ConfigService, LocalStorageAdapter, S3PrivateFileStorage],
      useFactory: (
        configService: ConfigService,
        localAdapter: LocalStorageAdapter,
        s3Adapter: S3PrivateFileStorage | null,
      ): IPublicObjectStorage =>
        isLocalDriver(configService) || !s3Adapter
          ? localAdapter
          : {
              upload: (input: UploadPublicObjectInput) =>
                s3Adapter.upload(input),
              delete: (key: string) => s3Adapter.deletePublicObject(key),
            },
    },
    {
      provide: PRIVATE_FILE_REPOSITORY,
      useClass: PrismaPrivateFileRepository,
    },
  ],
  exports: [
    PUBLIC_IMAGE_STORAGE,
    PRIVATE_FILE_STORAGE,
    PUBLIC_OBJECT_STORAGE,
    PRIVATE_FILE_REPOSITORY,
  ],
})
export class StorageModule {}
