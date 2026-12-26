import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  MAX_STORAGE_FILE_SIZE_BYTES,
  PRIVATE_FILE_MIME_TYPES,
  PRIVATE_FILE_REPOSITORY,
  PRIVATE_FILE_STORAGE,
  PrivateFileResourceType,
  STORAGE_ERROR_CODES,
  STORAGE_MESSAGES,
} from '../../domain/storage.constants';
import {
  StoragePayloadTooLargeError,
  StorageValidationError,
} from '../../domain/storage.errors';
import { type IPrivateFileRepository } from '../../domain/private-file.repository.interface';
import { type IPrivateFileStorage } from '../../domain/private-file-storage.interface';
import { detectFileMimeType } from '../../infrastructure/file-signature.helper';
import { UploadedFileBuffer } from './upload-public-image.command';

export interface UploadPrivateFileResult {
  id: string;
  resourceType: string;
  mimeType: string;
  sizeBytes: number;
}

export class UploadPrivateFileCommand {
  constructor(
    public readonly ownerId: string,
    public readonly file: UploadedFileBuffer | undefined,
    public readonly resourceType: PrivateFileResourceType,
    public readonly resourceId?: string,
  ) {}
}

@CommandHandler(UploadPrivateFileCommand)
export class UploadPrivateFileHandler implements ICommandHandler<
  UploadPrivateFileCommand,
  UploadPrivateFileResult
> {
  constructor(
    @Inject(PRIVATE_FILE_STORAGE)
    private readonly privateFileStorage: IPrivateFileStorage,
    @Inject(PRIVATE_FILE_REPOSITORY)
    private readonly privateFileRepository: IPrivateFileRepository,
  ) {}

  async execute(
    command: UploadPrivateFileCommand,
  ): Promise<UploadPrivateFileResult> {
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
      !(PRIVATE_FILE_MIME_TYPES as readonly string[]).includes(detectedMimeType)
    ) {
      throw new StorageValidationError(
        STORAGE_MESSAGES.INVALID_PRIVATE_FILE_TYPE,
        STORAGE_ERROR_CODES.INVALID_FILE_TYPE,
      );
    }

    const prefix = `private/${command.resourceType.toLowerCase()}`;
    const uploaded = await this.privateFileStorage.upload({
      buffer: command.file.buffer,
      mimeType: detectedMimeType,
      prefix,
    });

    try {
      const record = await this.privateFileRepository.create({
        ownerId: command.ownerId,
        resourceType: command.resourceType,
        resourceId: command.resourceId ?? null,
        storageKey: uploaded.storageKey,
        mimeType: detectedMimeType,
        sizeBytes: uploaded.sizeBytes,
      });

      return {
        id: record.id,
        resourceType: record.resourceType,
        mimeType: record.mimeType,
        sizeBytes: record.sizeBytes,
      };
    } catch (error) {
      // Dọn object mồ côi trên R2/local nếu lưu metadata vào CSDL thất bại
      await this.privateFileStorage
        .delete(uploaded.storageKey)
        .catch(() => undefined);
      throw error;
    }
  }
}
