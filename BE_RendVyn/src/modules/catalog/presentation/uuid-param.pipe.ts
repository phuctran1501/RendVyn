import { Injectable, ParseUUIDPipe, PipeTransform } from '@nestjs/common';
import { InvalidIdError } from '../domain/catalog.errors';

const parseUuid = new ParseUUIDPipe({
  exceptionFactory: () => new InvalidIdError(),
});

/**
 * Kiểm tra `:id` là UUID (sai thì 400 tiếng Việt) và đưa về chữ thường,
 * để so sánh id ở tầng Application khớp với id PostgreSQL trả về.
 */
@Injectable()
export class CatalogUuidPipe implements PipeTransform<string, Promise<string>> {
  async transform(value: string): Promise<string> {
    const id = await parseUuid.transform(value, { type: 'param' });
    return id.toLowerCase();
  }
}

export const catalogUuidPipe = new CatalogUuidPipe();
