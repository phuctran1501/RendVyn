import { BadRequestException, ValidationError } from '@nestjs/common';
import { FieldValidationError } from '../../domain/domain.error';

function flattenValidationErrors(
  validationErrors: ValidationError[],
  parentPath = '',
): FieldValidationError[] {
  const result: FieldValidationError[] = [];

  for (const err of validationErrors) {
    const field = parentPath ? `${parentPath}.${err.property}` : err.property;

    if (err.constraints) {
      const firstMessage = Object.values(err.constraints)[0];
      if (firstMessage) {
        result.push({ field, message: firstMessage });
      }
    }

    if (err.children && err.children.length > 0) {
      result.push(...flattenValidationErrors(err.children, field));
    }
  }

  return result;
}

/**
 * Chuyển lỗi ValidationError của class-validator thành cấu trúc { success: false, message, errorCode, errors }.
 */
export function validationExceptionFactory(
  validationErrors: ValidationError[],
): BadRequestException {
  const errors = flattenValidationErrors(validationErrors);
  return new BadRequestException({
    message: 'Dữ liệu đầu vào không hợp lệ',
    errorCode: 'VALIDATION_ERROR',
    errors,
  });
}
