export const MAX_STORAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const DEFAULT_SIGNED_URL_TTL_SECONDS = 300;
export const DEFAULT_LOCAL_STORAGE_DIR = 'local_storage';
export const DEFAULT_STORAGE_DRIVER = 'local';

export const PUBLIC_IMAGE_FOLDERS = [
  'products',
  'shops',
  'reviews',
  'avatars',
] as const;

export type PublicImageFolder = (typeof PUBLIC_IMAGE_FOLDERS)[number];

export const PRIVATE_FILE_RESOURCE_TYPES = [
  'SHOP_VERIFICATION',
  'RETURN_EVIDENCE',
  'DISPUTE_EVIDENCE',
  'COD_REFUND_PROOF',
] as const;

export type PrivateFileResourceType =
  (typeof PRIVATE_FILE_RESOURCE_TYPES)[number];

export const PUBLIC_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const PRIVATE_FILE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export type PublicImageMimeType = (typeof PUBLIC_IMAGE_MIME_TYPES)[number];
export type PrivateFileMimeType = (typeof PRIVATE_FILE_MIME_TYPES)[number];
export type SupportedMimeType = PrivateFileMimeType;

export const STORAGE_ENV_KEYS = {
  DRIVER: 'STORAGE_DRIVER',
  LOCAL_STORAGE_DIR: 'LOCAL_STORAGE_DIR',
  CLOUDINARY_CLOUD_NAME: 'CLOUDINARY_CLOUD_NAME',
  CLOUDINARY_API_KEY: 'CLOUDINARY_API_KEY',
  CLOUDINARY_API_SECRET: 'CLOUDINARY_API_SECRET',
  S3_ENDPOINT: 'S3_ENDPOINT',
  S3_REGION: 'S3_REGION',
  S3_ACCESS_KEY_ID: 'S3_ACCESS_KEY_ID',
  S3_SECRET_ACCESS_KEY: 'S3_SECRET_ACCESS_KEY',
  S3_PUBLIC_BUCKET: 'S3_PUBLIC_BUCKET',
  S3_PRIVATE_BUCKET: 'S3_PRIVATE_BUCKET',
  S3_PUBLIC_URL: 'S3_PUBLIC_URL',
  S3_FORCE_PATH_STYLE: 'S3_FORCE_PATH_STYLE',
  S3_PRESIGNED_URL_TTL_SECONDS: 'S3_PRESIGNED_URL_TTL_SECONDS',
} as const;

export const STORAGE_ERROR_CODES = {
  FILE_REQUIRED: 'STORAGE_FILE_REQUIRED',
  INVALID_FILE_TYPE: 'STORAGE_INVALID_FILE_TYPE',
  PAYLOAD_TOO_LARGE: 'STORAGE_PAYLOAD_TOO_LARGE',
  INVALID_FOLDER: 'STORAGE_INVALID_FOLDER',
  INVALID_RESOURCE_TYPE: 'STORAGE_INVALID_RESOURCE_TYPE',
  INVALID_STORAGE_KEY: 'STORAGE_INVALID_STORAGE_KEY',
  PRIVATE_FILE_NOT_FOUND: 'STORAGE_PRIVATE_FILE_NOT_FOUND',
  PRIVATE_FILE_FORBIDDEN: 'STORAGE_PRIVATE_FILE_FORBIDDEN',
  PROVIDER_ERROR: 'STORAGE_PROVIDER_ERROR',
} as const;

export const STORAGE_MESSAGES = {
  UPLOAD_PUBLIC_IMAGE_SUCCESS: 'Tải lên ảnh thành công',
  UPLOAD_PRIVATE_FILE_SUCCESS: 'Tải lên tệp riêng tư thành công',
  GET_PRIVATE_FILE_SUCCESS: 'Cấp đường dẫn tải tệp riêng tư thành công',
  FILE_REQUIRED: 'Vui lòng chọn tệp để tải lên',
  INVALID_PUBLIC_IMAGE_TYPE: 'Chỉ chấp nhận ảnh định dạng JPEG, PNG hoặc WebP',
  INVALID_PRIVATE_FILE_TYPE:
    'Chỉ chấp nhận tệp định dạng JPEG, PNG, WebP hoặc PDF',
  PAYLOAD_TOO_LARGE: 'Tệp vượt quá dung lượng tối đa 5 MB',
  INVALID_FOLDER: 'Thư mục lưu ảnh không hợp lệ',
  INVALID_RESOURCE_TYPE: 'Loại tài nguyên tệp riêng tư không hợp lệ',
  INVALID_STORAGE_KEY: 'Đường dẫn tệp lưu trữ không hợp lệ',
  PRIVATE_FILE_NOT_FOUND: 'Không tìm thấy tệp riêng tư',
  PRIVATE_FILE_FORBIDDEN: 'Bạn không có quyền truy cập tệp riêng tư này',
  PROVIDER_ERROR: 'Không thể kết nối dịch vụ lưu trữ, vui lòng thử lại sau',
} as const;

export const PUBLIC_IMAGE_STORAGE = Symbol('PUBLIC_IMAGE_STORAGE');
export const PRIVATE_FILE_STORAGE = Symbol('PRIVATE_FILE_STORAGE');
export const PUBLIC_OBJECT_STORAGE = Symbol('PUBLIC_OBJECT_STORAGE');
export const PRIVATE_FILE_REPOSITORY = Symbol('PRIVATE_FILE_REPOSITORY');
