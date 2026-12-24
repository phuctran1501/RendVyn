import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  STORAGE_ERROR_CODES,
  STORAGE_MESSAGES,
} from '../../domain/storage.constants';

/**
 * Chuẩn hóa lỗi vượt dung lượng 5 MB từ Multer FileInterceptor về envelope JSON chuẩn.
 */
@Catch(PayloadTooLargeException)
export class StorageMulterExceptionFilter implements ExceptionFilter {
  catch(_exception: PayloadTooLargeException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(HttpStatus.PAYLOAD_TOO_LARGE).json({
      success: false,
      message: STORAGE_MESSAGES.PAYLOAD_TOO_LARGE,
      errorCode: STORAGE_ERROR_CODES.PAYLOAD_TOO_LARGE,
    });
  }
}
