import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ProductNotFoundError } from '../../domain/catalog.errors';
import {
  type IProductReadRepository,
  PRODUCT_READ_REPOSITORY,
  ProductDetailView,
} from '../../domain/product-read.repository.interface';

export class GetProductBySlugQuery {
  constructor(public readonly slug: string) {}
}

/**
 * 404 khi sản phẩm không tồn tại, chưa ACTIVE hoặc shop không APPROVED (BR-CATALOG-05).
 */
@QueryHandler(GetProductBySlugQuery)
export class GetProductBySlugHandler implements IQueryHandler<
  GetProductBySlugQuery,
  ProductDetailView
> {
  constructor(
    @Inject(PRODUCT_READ_REPOSITORY)
    private readonly productReadRepository: IProductReadRepository,
  ) {}

  async execute(query: GetProductBySlugQuery): Promise<ProductDetailView> {
    const product = await this.productReadRepository.findPublicBySlug(
      query.slug,
    );
    if (!product) {
      throw new ProductNotFoundError();
    }
    return product;
  }
}
