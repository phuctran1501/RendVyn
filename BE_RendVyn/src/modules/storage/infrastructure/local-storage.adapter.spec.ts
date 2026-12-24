import { ConfigService } from '@nestjs/config';
import { rm } from 'node:fs/promises';
import * as path from 'node:path';
import { Readable } from 'node:stream';
import { STORAGE_ENV_KEYS } from '../domain/storage.constants';
import {
  PrivateFileNotFoundError,
  StorageValidationError,
} from '../domain/storage.errors';
import { LocalStorageAdapter } from './local-storage.adapter';

async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string));
  }
  return Buffer.concat(chunks);
}

describe('LocalStorageAdapter', () => {
  const testDir = `local_storage/test-unit-${Date.now()}`;
  let adapter: LocalStorageAdapter;

  beforeEach(() => {
    const configService = {
      get: (key: string) =>
        key === STORAGE_ENV_KEYS.LOCAL_STORAGE_DIR ? testDir : undefined,
    } as ConfigService;
    adapter = new LocalStorageAdapter(configService);
  });

  afterAll(async () => {
    await rm(path.resolve(process.cwd(), testDir), {
      recursive: true,
      force: true,
    });
  });

  it('lưu và xóa ảnh công khai trong thư mục chỉ định', async () => {
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01,
    ]);
    const result = await adapter.upload({
      buffer: pngBuffer,
      mimeType: 'image/png',
      folder: 'products',
    });

    expect(result.url).toMatch(
      /^\/local-storage\/public-images\/products\/.+\.png$/,
    );
    expect(result.publicId).toMatch(/^rendvyn\/products\//);
    expect(result.sizeBytes).toBe(pngBuffer.length);

    await expect(adapter.delete(result.publicId)).resolves.toBeUndefined();
  });

  it('lưu, stream và không cấp signed URL cho tệp riêng tư', async () => {
    const pdfBuffer = Buffer.from('%PDF-1.7\nprivate content', 'ascii');
    const uploaded = await adapter.upload({
      buffer: pdfBuffer,
      mimeType: 'application/pdf',
      prefix: 'private/shop_verification',
    });

    expect(uploaded.storageKey).toMatch(
      /^private\/shop_verification\/.+\.pdf$/,
    );
    expect(await adapter.getSignedUrl()).toBeNull();

    const stream = await adapter.getStream(uploaded.storageKey);
    const content = await streamToBuffer(stream);
    expect(content.equals(pdfBuffer)).toBe(true);

    await adapter.delete(uploaded.storageKey);
    await expect(adapter.getStream(uploaded.storageKey)).rejects.toThrow(
      PrivateFileNotFoundError,
    );
  });

  it('xóa hàng loạt theo prefix (phục vụ T-29 scan-images purge)', async () => {
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    await adapter.upload({
      buffer: pngBuffer,
      mimeType: 'image/png',
      prefix: 'scan-images/room-1',
    });
    await adapter.upload({
      buffer: pngBuffer,
      mimeType: 'image/png',
      prefix: 'scan-images/room-1',
    });

    const deletedCount = await adapter.deleteByPrefix('scan-images/room-1');
    expect(deletedCount).toBe(2);
    expect(await adapter.deleteByPrefix('scan-images/room-1')).toBe(0);
  });

  it('chuẩn hóa key public-object khi có dấu / ở đầu và xóa được bằng key trả về', async () => {
    const glbBuffer = Buffer.from('glTF sample bytes', 'ascii');
    const uploaded = await adapter.upload({
      buffer: glbBuffer,
      contentType: 'model/gltf-binary',
      key: '/models/chair.glb',
    });

    expect(uploaded.key).toBe('models/chair.glb');
    expect(uploaded.url).toBe('/local-storage/public-objects/models/chair.glb');
    await expect(adapter.delete(uploaded.key)).resolves.toBeUndefined();
  });

  it('chặn đứng tấn công path traversal', async () => {
    await expect(adapter.getStream('../../etc/passwd')).rejects.toThrow(
      StorageValidationError,
    );
    await expect(adapter.getStream('..\\..\\secret.txt')).rejects.toThrow(
      StorageValidationError,
    );
    await expect(adapter.delete('../outside-file')).rejects.toThrow(
      StorageValidationError,
    );
    await expect(adapter.deleteByPrefix('../../')).rejects.toThrow(
      StorageValidationError,
    );
  });
});
