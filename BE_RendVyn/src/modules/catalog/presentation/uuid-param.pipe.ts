import { ParseUUIDPipe } from '@nestjs/common';
import { InvalidIdError } from '../domain/catalog.errors';

/**
 * Kiểm tra `:id` là UUID, sai thì trả 400 với thông báo tiếng Việt.
 */
export const catalogUuidPipe = new ParseUUIDPipe({
  exceptionFactory: () => new InvalidIdError(),
});
