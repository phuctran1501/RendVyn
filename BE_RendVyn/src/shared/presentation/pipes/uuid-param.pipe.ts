import { Injectable, ParseUUIDPipe, PipeTransform } from '@nestjs/common';
import { DomainError } from '../../domain/domain.error';

const INVALID_ID_CODE = 'INVALID_ID';
const INVALID_ID_MESSAGE = 'Mã định danh không hợp lệ';

const parseUuid = new ParseUUIDPipe({
  exceptionFactory: () =>
    new DomainError(INVALID_ID_MESSAGE, 400, INVALID_ID_CODE),
});

/**
 * Kiểm tra param URL là UUID hợp lệ (sai trả 400 tiếng Việt) và chuẩn hóa chữ thường
 * để so sánh khớp với PostgreSQL.
 */
@Injectable()
export class UuidParamPipe implements PipeTransform<string, Promise<string>> {
  async transform(value: string): Promise<string> {
    const id = await parseUuid.transform(value, { type: 'param' });
    return id.toLowerCase();
  }
}

export const uuidParamPipe = new UuidParamPipe();
