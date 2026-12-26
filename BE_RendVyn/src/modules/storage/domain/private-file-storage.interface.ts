import { Readable } from 'node:stream';
import { PrivateFileMimeType } from './storage.constants';

export interface UploadPrivateFileInput {
  buffer: Buffer;
  mimeType: PrivateFileMimeType;
  prefix: string;
}

export interface UploadPrivateFileOutput {
  storageKey: string;
  sizeBytes: number;
}

/**
 * Port lưu trữ tệp riêng tư và ảnh quét tạm (Cloudflare R2 private bucket hoặc local fallback).
 */
export interface IPrivateFileStorage {
  upload(input: UploadPrivateFileInput): Promise<UploadPrivateFileOutput>;
  getSignedUrl(
    storageKey: string,
    expiresInSeconds: number,
  ): Promise<string | null>;
  getStream(storageKey: string): Promise<Readable>;
  delete(storageKey: string): Promise<void>;
  deleteByPrefix(prefix: string): Promise<number>;
}
