import { Controller, Get, Param, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompareProductsQuery } from '../application/queries/compare-products.query';
import { GetProductBySlugQuery } from '../application/queries/get-product-by-slug.query';
import {
  ProductListResult,
  SearchProductsQuery,
} from '../application/queries/search-products.query';
import {
  CATALOG_LIMITS,
  DEFAULT_PRODUCT_SORT,
} from '../domain/catalog.constants';
import {
  CompareProductView,
  ProductDetailView,
} from '../domain/product-read.repository.interface';
import { CompareProductsQueryDto } from './dto/compare-products.query.dto';
import { ListProductsQueryDto } from './dto/list-products.query.dto';

@ApiTags('Catalog')
@Controller('products')
export class ProductsController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @ApiOperation({
    summary:
      'Tìm kiếm (FTS), lọc, sắp xếp, phân trang sản phẩm ACTIVE của shop APPROVED',
  })
  search(@Query() query: ListProductsQueryDto): Promise<ProductListResult> {
    return this.queryBus.execute(
      new SearchProductsQuery({
        page: query.page ?? CATALOG_LIMITS.DEFAULT_PAGE,
        limit: query.limit ?? CATALOG_LIMITS.DEFAULT_LIMIT,
        sort: query.sort ?? DEFAULT_PRODUCT_SORT,
        q: query.q,
        categoryId: query.categoryId,
        brandId: query.brandId,
        shopSlug: query.shopSlug,
        minPriceVnd: query.minPriceVnd,
        maxPriceVnd: query.maxPriceVnd,
        maxWidthCm: query.maxWidthCm,
        maxDepthCm: query.maxDepthCm,
        maxHeightCm: query.maxHeightCm,
        styleTag: query.styleTag,
      }),
    );
  }

  // Phải khai báo trước ':slug', nếu không "compare" bị hiểu là slug.
  @Get('compare')
  @ApiOperation({ summary: 'So sánh 2–4 sản phẩm công khai' })
  compare(
    @Query() query: CompareProductsQueryDto,
  ): Promise<CompareProductView[]> {
    return this.queryBus.execute(new CompareProductsQuery(query.ids));
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Chi tiết sản phẩm công khai theo slug' })
  getBySlug(@Param('slug') slug: string): Promise<ProductDetailView> {
    return this.queryBus.execute(new GetProductBySlugQuery(slug));
  }
}
