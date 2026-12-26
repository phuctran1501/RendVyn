import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role.enum';
import { CurrentUser } from '../../../shared/presentation/decorators/current-user.decorator';
import { OptionalJwtAuthGuard } from '../../../shared/presentation/guards/optional-jwt-auth.guard';
import type { AuthenticatedUser } from '../../../shared/presentation/types/authenticated-request.interface';
import {
  CategoryListResult,
  ListCategoriesQuery,
} from '../application/queries/list-categories.query';
import { ListCategoriesQueryDto } from './dto/category.dto';

@ApiTags('Catalog')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Danh sách danh mục đang hoạt động; ADMIN thêm includeInactive=true để xem cả danh mục ẩn',
  })
  list(
    @Query() query: ListCategoriesQueryDto,
    @CurrentUser() user: AuthenticatedUser | undefined,
  ): Promise<CategoryListResult> {
    const isAdmin = user?.roles.includes(Role.ADMIN) ?? false;
    return this.queryBus.execute(
      new ListCategoriesQuery(isAdmin && query.includeInactive === true),
    );
  }
}
