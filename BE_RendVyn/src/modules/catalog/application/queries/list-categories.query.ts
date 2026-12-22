import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  CATEGORY_REPOSITORY,
  CategoryRecord,
  type ICategoryRepository,
} from '../../domain/category.repository.interface';

export interface CategoryListResult {
  items: CategoryRecord[];
}

/**
 * `includeInactive` chỉ có hiệu lực khi người gọi là ADMIN; controller quyết định cờ này.
 */
export class ListCategoriesQuery {
  constructor(public readonly includeInactive: boolean) {}
}

@QueryHandler(ListCategoriesQuery)
export class ListCategoriesHandler implements IQueryHandler<
  ListCategoriesQuery,
  CategoryListResult
> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(query: ListCategoriesQuery): Promise<CategoryListResult> {
    return {
      items: await this.categoryRepository.list(query.includeInactive),
    };
  }
}
