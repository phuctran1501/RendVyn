export interface UploadPublicObjectInput {
  buffer: Buffer;
  contentType: string;
  key: string;
}

export interface UploadPublicObjectOutput {
  url: string;
  key: string;
  sizeBytes: number;
}

/**
 * Port lưu trữ đối tượng công khai (mô hình 3D .glb/.gltf cho T-15 trên R2 public bucket hoặc local fallback).
 */
export interface IPublicObjectStorage {
  upload(input: UploadPublicObjectInput): Promise<UploadPublicObjectOutput>;
  delete(key: string): Promise<void>;
}
