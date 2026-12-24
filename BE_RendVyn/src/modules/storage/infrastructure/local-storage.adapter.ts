import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, rm, stat, unlink, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { Readable } from 'node:stream';
import {
  IPrivateFileStorage,
  UploadPrivateFileInput,
  UploadPrivateFileOutput,
} from '../domain/private-file-storage.interface';
import {
  IPublicImageStorage,
  UploadPublicImageInput,
  UploadPublicImageOutput,
} from '../domain/public-image-storage.interface';
import {
  IPublicObjectStorage,
  UploadPublicObjectInput,
  UploadPublicObjectOutput,
} from '../domain/public-object-storage.interface';
import {
  DEFAULT_LOCAL_STORAGE_DIR,
  STORAGE_ENV_KEYS,
  STORAGE_ERROR_CODES,
  STORAGE_MESSAGES,
} from '../domain/storage.constants';
import {
  PrivateFileNotFoundError,
  StorageValidationError,
} from '../domain/storage.errors';
import { getExtensionForMimeType } from './file-signature.helper';

function isNodeNotFoundError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'ENOENT'
  );
}

/**
 * Adapter lưu trữ cục bộ (fallback khi STORAGE_DRIVER=local cho dev offline và CI).
 * Chặn chặt path traversal và không trả URL công khai cho PrivateFile.
 */
@Injectable()
export class LocalStorageAdapter
  implements IPublicImageStorage, IPrivateFileStorage, IPublicObjectStorage
{
  private readonly baseDir: string;

  constructor(private readonly configService: ConfigService) {
    const configuredDir =
      this.configService.get<string>(STORAGE_ENV_KEYS.LOCAL_STORAGE_DIR) ??
      DEFAULT_LOCAL_STORAGE_DIR;
    this.baseDir = path.resolve(process.cwd(), configuredDir);
  }

  private resolveSafePath(relativeKey: string): string {
    if (
      !relativeKey ||
      relativeKey.includes('\0') ||
      path.isAbsolute(relativeKey) ||
      /^[a-zA-Z]:/.test(relativeKey)
    ) {
      throw new StorageValidationError(
        STORAGE_MESSAGES.INVALID_STORAGE_KEY,
        STORAGE_ERROR_CODES.INVALID_STORAGE_KEY,
      );
    }

    const normalized = relativeKey.replaceAll('\\', '/');
    const segments = normalized.split('/');
    if (segments.some((seg) => seg === '..' || seg === '.' || seg === '')) {
      throw new StorageValidationError(
        STORAGE_MESSAGES.INVALID_STORAGE_KEY,
        STORAGE_ERROR_CODES.INVALID_STORAGE_KEY,
      );
    }

    const resolved = path.resolve(this.baseDir, ...segments);
    const basePrefix = this.baseDir.endsWith(path.sep)
      ? this.baseDir
      : `${this.baseDir}${path.sep}`;

    if (!resolved.startsWith(basePrefix)) {
      throw new StorageValidationError(
        STORAGE_MESSAGES.INVALID_STORAGE_KEY,
        STORAGE_ERROR_CODES.INVALID_STORAGE_KEY,
      );
    }

    return resolved;
  }

  async upload(input: UploadPublicImageInput): Promise<UploadPublicImageOutput>;
  async upload(input: UploadPrivateFileInput): Promise<UploadPrivateFileOutput>;
  async upload(
    input: UploadPublicObjectInput,
  ): Promise<UploadPublicObjectOutput>;
  async upload(
    input:
      UploadPublicImageInput | UploadPrivateFileInput | UploadPublicObjectInput,
  ): Promise<
    UploadPublicImageOutput | UploadPrivateFileOutput | UploadPublicObjectOutput
  > {
    if ('folder' in input) {
      const extension = getExtensionForMimeType(input.mimeType);
      const fileName = `${randomUUID()}.${extension}`;
      const publicId = `rendvyn/${input.folder}/${fileName.replace(`.${extension}`, '')}`;
      const relativeKey = `public-images/${input.folder}/${fileName}`;
      const filePath = this.resolveSafePath(relativeKey);

      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, input.buffer);

      return {
        url: `/local-storage/${relativeKey}`,
        publicId,
        mimeType: input.mimeType,
        sizeBytes: input.buffer.length,
      };
    }

    if ('prefix' in input) {
      const extension = getExtensionForMimeType(input.mimeType);
      const sanitizedPrefix = input.prefix
        .replaceAll('\\', '/')
        .replace(/^\/+|\/+$/g, '');
      const storageKey = `${sanitizedPrefix}/${randomUUID()}.${extension}`;
      const filePath = this.resolveSafePath(`private-files/${storageKey}`);

      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, input.buffer);

      return {
        storageKey,
        sizeBytes: input.buffer.length,
      };
    }

    const sanitizedKey = input.key.replaceAll('\\', '/').replace(/^\/+/, '');
    const relativeKey = `public-objects/${sanitizedKey}`;
    const filePath = this.resolveSafePath(relativeKey);

    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, input.buffer);

    return {
      url: `/local-storage/${relativeKey}`,
      key: sanitizedKey,
      sizeBytes: input.buffer.length,
    };
  }

  getSignedUrl(): Promise<string | null> {
    // Chế độ local không cấp URL công khai; controller sẽ stream nhị phân trực tiếp sau khi check quyền
    return Promise.resolve(null);
  }

  async getStream(storageKey: string): Promise<Readable> {
    const filePath = this.resolveSafePath(`private-files/${storageKey}`);
    try {
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) {
        throw new PrivateFileNotFoundError();
      }
    } catch (error) {
      if (isNodeNotFoundError(error)) {
        throw new PrivateFileNotFoundError();
      }
      throw error;
    }

    return createReadStream(filePath);
  }

  async delete(keyOrPublicId: string): Promise<void> {
    if (keyOrPublicId.startsWith('rendvyn/')) {
      const folderRelative = keyOrPublicId.replace(/^rendvyn\//, '');
      const folderPath = path.dirname(
        this.resolveSafePath(`public-images/${folderRelative}`),
      );
      const baseName = path.basename(folderRelative);
      try {
        const entries = await readdir(folderPath);
        await Promise.all(
          entries
            .filter((entry) => entry.startsWith(`${baseName}.`))
            .map((entry) =>
              unlink(path.join(folderPath, entry)).catch((err) => {
                if (!isNodeNotFoundError(err)) {
                  throw err;
                }
              }),
            ),
        );
      } catch (error) {
        if (!isNodeNotFoundError(error)) {
          throw error;
        }
      }
      return;
    }

    const sanitizedKey = keyOrPublicId
      .replaceAll('\\', '/')
      .replace(/^\/+/, '');
    const candidates = [
      `private-files/${sanitizedKey}`,
      `public-objects/${sanitizedKey}`,
    ];
    for (const candidate of candidates) {
      const filePath = this.resolveSafePath(candidate);
      try {
        await unlink(filePath);
      } catch (error) {
        if (!isNodeNotFoundError(error)) {
          throw error;
        }
      }
    }
  }

  async deleteByPrefix(prefix: string): Promise<number> {
    const sanitizedPrefix = prefix
      .replaceAll('\\', '/')
      .replace(/^\/+|\/+$/g, '');
    const targetDir = this.resolveSafePath(`private-files/${sanitizedPrefix}`);

    try {
      const count = await this.countFilesRecursive(targetDir);
      await rm(targetDir, { recursive: true, force: true });
      return count;
    } catch (error) {
      if (isNodeNotFoundError(error)) {
        return 0;
      }
      throw error;
    }
  }

  private async countFilesRecursive(dirPath: string): Promise<number> {
    const entries = await readdir(dirPath, { withFileTypes: true });
    let total = 0;
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        total += await this.countFilesRecursive(fullPath);
      } else if (entry.isFile()) {
        total += 1;
      }
    }
    return total;
  }
}
