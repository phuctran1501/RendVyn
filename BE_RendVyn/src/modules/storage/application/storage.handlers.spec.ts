import { ConfigService } from '@nestjs/config';
import { Readable } from 'node:stream';
import { Role } from '../../../shared/domain/role.enum';
import { UserStatus } from '../../../shared/domain/user-status.enum';
import { AuthenticatedUser } from '../../../shared/presentation/types/authenticated-request.interface';
import { IPrivateFileRepository } from '../domain/private-file.repository.interface';
import { IPrivateFileStorage } from '../domain/private-file-storage.interface';
import { IPublicImageStorage } from '../domain/public-image-storage.interface';
import {
  MAX_STORAGE_FILE_SIZE_BYTES,
  STORAGE_ENV_KEYS,
} from '../domain/storage.constants';
import {
  PrivateFileForbiddenError,
  PrivateFileNotFoundError,
  StoragePayloadTooLargeError,
  StorageValidationError,
} from '../domain/storage.errors';
import {
  UploadPrivateFileCommand,
  UploadPrivateFileHandler,
} from './commands/upload-private-file.command';
import {
  UploadPublicImageCommand,
  UploadPublicImageHandler,
} from './commands/upload-public-image.command';
import {
  GetPrivateFileAccessHandler,
  GetPrivateFileAccessQuery,
} from './queries/get-private-file-access.query';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
]);
const VALID_PDF = Buffer.from('%PDF-1.7\ncontent', 'ascii');
const FAKE_SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

function buildUser(
  id: string,
  roles: Role[] = [Role.CUSTOMER],
): AuthenticatedUser {
  return {
    id,
    email: `${id}@example.com`,
    roles,
    status: UserStatus.ACTIVE,
  };
}

describe('Storage CQRS handlers', () => {
  describe('UploadPublicImageHandler', () => {
    let uploadMock: jest.Mock;
    let publicStorage: jest.Mocked<IPublicImageStorage>;
    let handler: UploadPublicImageHandler;

    beforeEach(() => {
      uploadMock = jest.fn().mockResolvedValue({
        url: 'https://cdn.example.com/a.png',
        publicId: 'rendvyn/products/a',
        mimeType: 'image/png',
        sizeBytes: VALID_PNG.length,
      });
      publicStorage = {
        upload: uploadMock,
        delete: jest.fn(),
      };
      handler = new UploadPublicImageHandler(publicStorage);
    });

    it('từ chối khi thiếu file', async () => {
      await expect(
        handler.execute(new UploadPublicImageCommand(undefined, 'products')),
      ).rejects.toThrow(StorageValidationError);
    });

    it('từ chối khi vượt quá 5 MB', async () => {
      await expect(
        handler.execute(
          new UploadPublicImageCommand(
            { buffer: VALID_PNG, size: MAX_STORAGE_FILE_SIZE_BYTES + 1 },
            'products',
          ),
        ),
      ).rejects.toThrow(StoragePayloadTooLargeError);
    });

    it('từ chối PDF và SVG giả làm ảnh công khai', async () => {
      await expect(
        handler.execute(
          new UploadPublicImageCommand(
            { buffer: VALID_PDF, size: VALID_PDF.length },
            'products',
          ),
        ),
      ).rejects.toThrow(StorageValidationError);

      await expect(
        handler.execute(
          new UploadPublicImageCommand(
            { buffer: FAKE_SVG, size: FAKE_SVG.length },
            'avatars',
          ),
        ),
      ).rejects.toThrow(StorageValidationError);
    });

    it('tải ảnh PNG hợp lệ lên storage adapter', async () => {
      const result = await handler.execute(
        new UploadPublicImageCommand(
          { buffer: VALID_PNG, size: VALID_PNG.length },
          'shops',
        ),
      );
      expect(result.url).toBe('https://cdn.example.com/a.png');
      expect(uploadMock).toHaveBeenCalledWith({
        buffer: VALID_PNG,
        mimeType: 'image/png',
        folder: 'shops',
      });
    });
  });

  describe('UploadPrivateFileHandler', () => {
    let deleteMock: jest.Mock;
    let privateStorage: jest.Mocked<IPrivateFileStorage>;
    let repository: jest.Mocked<IPrivateFileRepository>;
    let handler: UploadPrivateFileHandler;

    beforeEach(() => {
      deleteMock = jest.fn().mockResolvedValue(undefined);
      privateStorage = {
        upload: jest.fn().mockResolvedValue({
          storageKey: 'private/shop_verification/abc.pdf',
          sizeBytes: VALID_PDF.length,
        }),
        getSignedUrl: jest.fn(),
        getStream: jest.fn(),
        delete: deleteMock,
        deleteByPrefix: jest.fn(),
      };
      repository = {
        create: jest.fn().mockResolvedValue({
          id: '11111111-1111-4111-8111-111111111111',
          ownerId: 'owner-1',
          resourceType: 'SHOP_VERIFICATION',
          resourceId: null,
          storageKey: 'private/shop_verification/abc.pdf',
          mimeType: 'application/pdf',
          sizeBytes: VALID_PDF.length,
          createdAt: new Date(),
        }),
        findById: jest.fn(),
        canAccessResource: jest.fn(),
      };
      handler = new UploadPrivateFileHandler(privateStorage, repository);
    });

    it('lưu tệp PDF hợp lệ và KHÔNG trả về url hoặc storageKey', async () => {
      const result = await handler.execute(
        new UploadPrivateFileCommand(
          'owner-1',
          { buffer: VALID_PDF, size: VALID_PDF.length },
          'SHOP_VERIFICATION',
        ),
      );

      expect(result).toEqual({
        id: '11111111-1111-4111-8111-111111111111',
        resourceType: 'SHOP_VERIFICATION',
        mimeType: 'application/pdf',
        sizeBytes: VALID_PDF.length,
      });
      expect('url' in result).toBe(false);
      expect('storageKey' in result).toBe(false);
    });

    it('dọn object mồ côi khi lưu bản ghi CSDL thất bại', async () => {
      repository.create.mockRejectedValueOnce(new Error('DB failure'));

      await expect(
        handler.execute(
          new UploadPrivateFileCommand(
            'owner-1',
            { buffer: VALID_PDF, size: VALID_PDF.length },
            'SHOP_VERIFICATION',
          ),
        ),
      ).rejects.toThrow('DB failure');

      expect(deleteMock).toHaveBeenCalledWith(
        'private/shop_verification/abc.pdf',
      );
    });
  });

  describe('GetPrivateFileAccessHandler', () => {
    let getStreamMock: jest.Mock;
    let privateStorage: jest.Mocked<IPrivateFileStorage>;
    let repository: jest.Mocked<IPrivateFileRepository>;
    let configService: ConfigService;
    let handler: GetPrivateFileAccessHandler;

    const sampleFile = {
      id: '11111111-1111-4111-8111-111111111111',
      ownerId: 'owner-1',
      resourceType: 'DISPUTE_EVIDENCE',
      resourceId: null,
      storageKey: 'private/dispute_evidence/abc.pdf',
      mimeType: 'application/pdf',
      sizeBytes: VALID_PDF.length,
      createdAt: new Date(),
    };

    beforeEach(() => {
      getStreamMock = jest.fn().mockResolvedValue(Readable.from(VALID_PDF));
      privateStorage = {
        upload: jest.fn(),
        getSignedUrl: jest
          .fn()
          .mockResolvedValue('https://r2.example.com/signed'),
        getStream: getStreamMock,
        delete: jest.fn(),
        deleteByPrefix: jest.fn(),
      };
      repository = {
        create: jest.fn(),
        findById: jest.fn().mockResolvedValue(sampleFile),
        canAccessResource: jest.fn().mockResolvedValue(false),
      };
      configService = {
        get: (key: string) =>
          key === STORAGE_ENV_KEYS.S3_PRESIGNED_URL_TTL_SECONDS
            ? '300'
            : undefined,
      } as ConfigService;
      handler = new GetPrivateFileAccessHandler(
        repository,
        privateStorage,
        configService,
      );
    });

    it('trả 404 khi không tìm thấy tệp', async () => {
      repository.findById.mockResolvedValueOnce(null);
      await expect(
        handler.execute(
          new GetPrivateFileAccessQuery(sampleFile.id, buildUser('owner-1')),
        ),
      ).rejects.toThrow(PrivateFileNotFoundError);
    });

    it('cho phép chủ sở hữu, ADMIN và bên liên quan truy cập', async () => {
      await expect(
        handler.execute(
          new GetPrivateFileAccessQuery(sampleFile.id, buildUser('owner-1')),
        ),
      ).resolves.toEqual({
        mode: 'signed-url',
        signedUrl: 'https://r2.example.com/signed',
        expiresInSeconds: 300,
      });

      await expect(
        handler.execute(
          new GetPrivateFileAccessQuery(
            sampleFile.id,
            buildUser('admin-1', [Role.ADMIN]),
          ),
        ),
      ).resolves.toMatchObject({ mode: 'signed-url' });

      repository.canAccessResource.mockResolvedValueOnce(true);
      await expect(
        handler.execute(
          new GetPrivateFileAccessQuery(sampleFile.id, buildUser('seller-1')),
        ),
      ).resolves.toMatchObject({ mode: 'signed-url' });
    });

    it('trả 403 khi người dùng không có quyền', async () => {
      await expect(
        handler.execute(
          new GetPrivateFileAccessQuery(sampleFile.id, buildUser('stranger-1')),
        ),
      ).rejects.toThrow(PrivateFileForbiddenError);
    });

    it('chuyển sang chế độ stream khi storage adapter trả signedUrl = null (local)', async () => {
      privateStorage.getSignedUrl.mockResolvedValueOnce(null);
      const result = await handler.execute(
        new GetPrivateFileAccessQuery(sampleFile.id, buildUser('owner-1')),
      );
      expect(result.mode).toBe('stream');
      expect(getStreamMock).toHaveBeenCalledWith(sampleFile.storageKey);
    });
  });
});
