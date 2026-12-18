import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError, FieldValidationError } from '../../domain/domain.error';
import { RequestWithId } from '../middleware/request-id.middleware';

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode?: string;
  errors?: FieldValidationError[];
}

interface PrismaErrorLike {
  code: string;
}

interface HttpExceptionBody {
  message?: string | string[];
  errorCode?: string;
  errors?: FieldValidationError[];
}

const PRISMA_ERROR_MAP: Record<
  string,
  { statusCode: number; message: string; errorCode: string }
> = {
  P2002: {
    statusCode: HttpStatus.CONFLICT,
    message: 'Dữ liệu đã tồn tại',
    errorCode: 'UNIQUE_CONSTRAINT_VIOLATION',
  },
  P2025: {
    statusCode: HttpStatus.NOT_FOUND,
    message: 'Không tìm thấy dữ liệu yêu cầu',
    errorCode: 'RECORD_NOT_FOUND',
  },
  P2003: {
    statusCode: HttpStatus.BAD_REQUEST,
    message: 'Dữ liệu liên kết không hợp lệ',
    errorCode: 'FOREIGN_KEY_CONSTRAINT_VIOLATION',
  },
};

function isPrismaErrorLike(exception: unknown): exception is PrismaErrorLike {
  return (
    typeof exception === 'object' &&
    exception !== null &&
    'code' in exception &&
    typeof exception.code === 'string' &&
    /^P\d{4}$/.test((exception as { code: string }).code)
  );
}

/**
 * Chuẩn hóa toàn bộ lỗi về dạng { success: false, message, errorCode?, errors? } và che stack trace khi 500.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();

    const { statusCode, payload } = this.resolveException(exception, request);

    if (request.requestId && !response.getHeader('X-Request-Id')) {
      response.setHeader('X-Request-Id', request.requestId);
    }

    response.status(statusCode).json(payload);
  }

  private resolveException(
    exception: unknown,
    request: RequestWithId,
  ): { statusCode: number; payload: ApiErrorResponse } {
    if (exception instanceof DomainError) {
      return {
        statusCode: exception.statusCode,
        payload: {
          success: false,
          message: exception.message,
          ...(exception.errorCode ? { errorCode: exception.errorCode } : {}),
          ...(exception.errors?.length ? { errors: exception.errors } : {}),
        },
      };
    }

    if (exception instanceof HttpException) {
      return this.mapHttpException(exception);
    }

    if (isPrismaErrorLike(exception)) {
      const mapped = PRISMA_ERROR_MAP[exception.code];
      if (mapped) {
        return {
          statusCode: mapped.statusCode,
          payload: {
            success: false,
            message: mapped.message,
            errorCode: mapped.errorCode,
          },
        };
      }
    }

    this.logger.error(
      JSON.stringify({
        requestId: request.requestId ?? null,
        method: request.method,
        path: request.url,
        errorName: exception instanceof Error ? exception.name : 'UnknownError',
        message:
          exception instanceof Error
            ? exception.message
            : 'Unexpected non-error thrown',
      }),
    );

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      payload: {
        success: false,
        message: 'Lỗi hệ thống, vui lòng thử lại sau',
        errorCode: 'INTERNAL_SERVER_ERROR',
      },
    };
  }

  private mapHttpException(exception: HttpException): {
    statusCode: number;
    payload: ApiErrorResponse;
  } {
    const statusCode = exception.getStatus();
    const rawResponse = exception.getResponse();

    if (typeof rawResponse === 'string') {
      return {
        statusCode,
        payload: {
          success: false,
          message: rawResponse,
        },
      };
    }

    const body = rawResponse as HttpExceptionBody;
    let message = exception.message;

    if (typeof body.message === 'string') {
      message = body.message.startsWith('Cannot ')
        ? 'Không tìm thấy đường dẫn yêu cầu'
        : body.message;
    } else if (Array.isArray(body.message) && body.message.length > 0) {
      message = body.message[0];
    }

    return {
      statusCode,
      payload: {
        success: false,
        message,
        ...(body.errorCode ? { errorCode: body.errorCode } : {}),
        ...(Array.isArray(body.errors) && body.errors.length > 0
          ? { errors: body.errors }
          : {}),
      },
    };
  }
}
