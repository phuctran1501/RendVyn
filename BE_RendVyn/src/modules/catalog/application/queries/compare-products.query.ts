import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  CompareProductView,
  type IProductReadRepository,
  PRODUCT_READ_REPOSITORY,
} from '../../domain/product-read.repository.interface';

/**
 * `ids` đã được DTO tách, bỏ trùng và kiểm tra 2–4 UUID.
 * Sản phẩm không công khai bị bỏ qua, không báo lỗi.
 */
export class CompareProductsQuery {
  constructor(public readonly ids: string[]) {}
}

@QueryHandler(CompareProductsQuery)
export class CompareProductsHandler implements IQueryHandler<
  CompareProductsQuery,
  CompareProductView[]
> {
  constructor(
    @Inject(PRODUCT_READ_REPOSITORY)
    private readonly productReadRepository: IProductReadRepository,
  ) {}

  execute(query: CompareProductsQuery): Promise<CompareProductView[]> {
    return this.productReadRepository.findForCompare(query.ids);
  }
}
