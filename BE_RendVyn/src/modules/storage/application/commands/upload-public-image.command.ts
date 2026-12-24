import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  MAX_STORAGE_FILE_SIZE_BYTES,
  PUBLIC_IMAGE_MIME_TYPES,
  PUBLIC_IMAGE_STORAGE,
  PublicImageFolder,
  PublicImageMimeType,
  STORAGE_ERROR_CODES,
  STORAGE_MESSAGES,
} from '../../domain/storage.constants';
import {
  StoragePayloadTooLargeError,
  StorageValidationError,
} from '../../domain/storage.errors';
import {
  type IPublicImageStorage,
  UploadPublicImageOutput,
} from '../../domain/public-image-storage.interface';
import { detectFileMimeType } from '../../infrastructure/file-signature.helper';

export interface UploadedFileBuffer {
  buffer: Buffer;
  size: number;
}

export class UploadPublicImageCommand {
  constructor(
    public readonly file: UploadedFileBuffer | undefined,
    public readonly folder: PublicImageFolder = 'products',
  ) {}
}

@CommandHandler(UploadPublicImageCommand)
export class UploadPublicImageHandler implements ICommandHandler<
  UploadPublicImageCommand,
  UploadPublicImageOutput
> {
  constructor(
    @Inject(PUBLIC_IMAGE_STORAGE)
    private readonly publicImageStorage: IPublicImageStorage,
  ) {}

  async execute(
    command: UploadPublicImageCommand,
  ): Promise<UploadPublicImageOutput> {
    if (!command.file || !command.file.buffer) {
      throw new StorageValidationError(
        STORAGE_MESSAGES.FILE_REQUIRED,
        STORAGE_ERROR_CODES.FILE_REQUIRED,
      );
    }

    if (command.file.size > MAX_STORAGE_FILE_SIZE_BYTES) {
      throw new StoragePayloadTooLargeError();
    }

    const detectedMimeType = detectFileMimeType(command.file.buffer);
    if (
      !detectedMimeType ||
      !(PUBLIC_IMAGE_MIME_TYPES as readonly string[]).includes(detectedMimeType)
    ) {
      throw new StorageValidationError(
        STORAGE_MESSAGES.INVALID_PUBLIC_IMAGE_TYPE,
        STORAGE_ERROR_CODES.INVALID_FILE_TYPE,
      );
    }

    return this.publicImageStorage.upload({
      buffer: command.file.buffer,
      mimeType: detectedMimeType as PublicImageMimeType,
      folder: command.folder,
    });
  }
}
