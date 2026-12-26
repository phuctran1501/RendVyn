import { PrivateFileMimeType } from './storage.constants';

export interface PrivateFileRecord {
  id: string;
  ownerId: string;
  resourceType: string;
  resourceId: string | null;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: Date;
}

export interface CreatePrivateFileInput {
  ownerId: string;
  resourceType: string;
  resourceId?: string | null;
  storageKey: string;
  mimeType: PrivateFileMimeType;
  sizeBytes: number;
}

/**
 * Port truy vấn metadata bảng PrivateFile và kiểm tra quyền liên quan đến tài nguyên.
 */
export interface IPrivateFileRepository {
  create(data: CreatePrivateFileInput): Promise<PrivateFileRecord>;
  findById(id: string): Promise<PrivateFileRecord | null>;
  canAccessResource(file: PrivateFileRecord, userId: string): Promise<boolean>;
}
