import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BRAND_REPOSITORY,
  BrandRecord,
  type IBrandRepository,
} from '../../domain/brand.repository.interface';

export class ListBrandsQuery {}

@QueryHandler(ListBrandsQuery)
export class ListBrandsHandler implements IQueryHandler<
  ListBrandsQuery,
  BrandRecord[]
> {
  constructor(
    @Inject(BRAND_REPOSITORY)
    private readonly brandRepository: IBrandRepository,
  ) {}

  execute(): Promise<BrandRecord[]> {
    return this.brandRepository.list();
  }
}
