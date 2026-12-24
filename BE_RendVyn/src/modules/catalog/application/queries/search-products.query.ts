import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PriceRangeInvalidError } from '../../domain/catalog.errors';
import {
  type IProductReadRepository,
  PRODUCT_READ_REPOSITORY,
  ProductSearchFilter,
  ProductSummaryView,
} from '../../domain/product-read.repository.interface';

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductListResult {
  items: ProductSummaryView[];
  pagination: Pagination;
}

export class SearchProductsQuery {
  constructor(public readonly filter: ProductSearchFilter) {}
}

/**
 * Tìm kiếm, lọc, sắp xếp, phân trang sản phẩm công khai (BR-CATALOG-03).
 */
@QueryHandler(SearchProductsQuery)
export class SearchProductsHandler implements IQueryHandler<
  SearchProductsQuery,
  ProductListResult
> {
  constructor(
    @Inject(PRODUCT_READ_REPOSITORY)
    private readonly productReadRepository: IProductReadRepository,
  ) {}

  async execute(query: SearchProductsQuery): Promise<ProductListResult> {
    const { filter } = query;
    if (
      filter.minPriceVnd !== undefined &&
      filter.maxPriceVnd !== undefined &&
      filter.minPriceVnd > filter.maxPriceVnd
    ) {
      throw new PriceRangeInvalidError();
    }

    const { items, total } = await this.productReadRepository.search(filter);

    return {
      items,
      pagination: {
        page: filter.page,
        limit: filter.limit,
        total,
        totalPages: Math.ceil(total / filter.limit),
      },
    };
  }
}
