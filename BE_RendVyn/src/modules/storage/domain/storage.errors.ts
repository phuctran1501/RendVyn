import { DomainError } from '../../../shared/domain/domain.error';
import { STORAGE_ERROR_CODES, STORAGE_MESSAGES } from './storage.constants';

export class StorageValidationError extends DomainError {
  constructor(
    message: string,
    errorCode: string = STORAGE_ERROR_CODES.INVALID_FILE_TYPE,
  ) {
    super(message, 400, errorCode);
  }
}

export class StoragePayloadTooLargeError extends DomainError {
  constructor(message: string = STORAGE_MESSAGES.PAYLOAD_TOO_LARGE) {
    super(message, 413, STORAGE_ERROR_CODES.PAYLOAD_TOO_LARGE);
  }
}

export class PrivateFileNotFoundError extends DomainError {
  constructor(message: string = STORAGE_MESSAGES.PRIVATE_FILE_NOT_FOUND) {
    super(message, 404, STORAGE_ERROR_CODES.PRIVATE_FILE_NOT_FOUND);
  }
}

export class PrivateFileForbiddenError extends DomainError {
  constructor(message: string = STORAGE_MESSAGES.PRIVATE_FILE_FORBIDDEN) {
    super(message, 403, STORAGE_ERROR_CODES.PRIVATE_FILE_FORBIDDEN);
  }
}

export class StorageProviderError extends DomainError {
  constructor(message: string = STORAGE_MESSAGES.PROVIDER_ERROR) {
    super(message, 502, STORAGE_ERROR_CODES.PROVIDER_ERROR);
  }
}
