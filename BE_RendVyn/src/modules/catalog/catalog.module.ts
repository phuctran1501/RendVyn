import { Module } from '@nestjs/common';
import { OptionalJwtAuthGuard } from '../../shared/presentation/guards/optional-jwt-auth.guard';
import { CreateBrandHandler } from './application/commands/create-brand.command';
import { CreateCategoryHandler } from './application/commands/create-category.command';
import { DeleteBrandHandler } from './application/commands/delete-brand.command';
import { DeleteCategoryHandler } from './application/commands/delete-category.command';
import { UpdateBrandHandler } from './application/commands/update-brand.command';
import { UpdateCategoryHandler } from './application/commands/update-category.command';
import { CompareProductsHandler } from './application/queries/compare-products.query';
import { GetProductBySlugHandler } from './application/queries/get-product-by-slug.query';
import { ListBrandsHandler } from './application/queries/list-brands.query';
import { ListCategoriesHandler } from './application/queries/list-categories.query';
import { SearchProductsHandler } from './application/queries/search-products.query';
import { BRAND_REPOSITORY } from './domain/brand.repository.interface';
import { CATEGORY_REPOSITORY } from './domain/category.repository.interface';
import { PRODUCT_READ_REPOSITORY } from './domain/product-read.repository.interface';
import { PrismaBrandRepository } from './infrastructure/prisma-brand.repository';
import { PrismaCategoryRepository } from './infrastructure/prisma-category.repository';
import { PrismaProductReadRepository } from './infrastructure/prisma-product-read.repository';
import { AdminCatalogController } from './presentation/admin-catalog.controller';
import { BrandsController } from './presentation/brands.controller';
import { CategoriesController } from './presentation/categories.controller';
import { ProductsController } from './presentation/products.controller';

const COMMAND_HANDLERS = [
  CreateCategoryHandler,
  UpdateCategoryHandler,
  DeleteCategoryHandler,
  CreateBrandHandler,
  UpdateBrandHandler,
  DeleteBrandHandler,
];

const QUERY_HANDLERS = [
  ListCategoriesHandler,
  ListBrandsHandler,
  SearchProductsHandler,
  CompareProductsHandler,
  GetProductBySlugHandler,
];

@Module({
  controllers: [
    CategoriesController,
    BrandsController,
    ProductsController,
    AdminCatalogController,
  ],
  providers: [
    ...COMMAND_HANDLERS,
    ...QUERY_HANDLERS,
    { provide: CATEGORY_REPOSITORY, useClass: PrismaCategoryRepository },
    { provide: BRAND_REPOSITORY, useClass: PrismaBrandRepository },
    {
      provide: PRODUCT_READ_REPOSITORY,
      useClass: PrismaProductReadRepository,
    },
    OptionalJwtAuthGuard,
  ],
})
export class CatalogModule {}
