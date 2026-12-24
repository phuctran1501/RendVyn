import { PublicImageFolder, PublicImageMimeType } from './storage.constants';

export interface UploadPublicImageInput {
  buffer: Buffer;
  mimeType: PublicImageMimeType;
  folder: PublicImageFolder;
}

export interface UploadPublicImageOutput {
  url: string;
  publicId: string;
  mimeType: PublicImageMimeType;
  sizeBytes: number;
}

/**
 * Port lưu trữ ảnh công khai (Cloudinary hoặc local fallback).
 */
export interface IPublicImageStorage {
  upload(input: UploadPublicImageInput): Promise<UploadPublicImageOutput>;
  delete(publicId: string): Promise<void>;
}
