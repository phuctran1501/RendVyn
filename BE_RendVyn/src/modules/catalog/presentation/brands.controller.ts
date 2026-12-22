import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListBrandsQuery } from '../application/queries/list-brands.query';
import { BrandRecord } from '../domain/brand.repository.interface';

@ApiTags('Catalog')
@Controller('brands')
export class BrandsController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách thương hiệu dùng chung' })
  list(): Promise<BrandRecord[]> {
    return this.queryBus.execute(new ListBrandsQuery());
  }
}
