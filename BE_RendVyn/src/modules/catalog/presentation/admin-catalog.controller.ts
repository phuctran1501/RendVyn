import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role.enum';
import { ResponseMessage } from '../../../shared/presentation/decorators/response-message.decorator';
import { Roles } from '../../../shared/presentation/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/presentation/guards/roles.guard';
import { CreateBrandCommand } from '../application/commands/create-brand.command';
import { CreateCategoryCommand } from '../application/commands/create-category.command';
import { DeleteBrandCommand } from '../application/commands/delete-brand.command';
import { DeleteCategoryCommand } from '../application/commands/delete-category.command';
import { UpdateBrandCommand } from '../application/commands/update-brand.command';
import { UpdateCategoryCommand } from '../application/commands/update-category.command';
import { BrandRecord } from '../domain/brand.repository.interface';
import { CATALOG_MESSAGES } from '../domain/catalog.constants';
import { CategoryRecord } from '../domain/category.repository.interface';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { catalogUuidPipe } from './uuid-param.pipe';

/**
 * ADMIN quản lý danh mục và thương hiệu dùng chung (BR-CATALOG-01).
 */
@ApiTags('Admin Catalog')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminCatalogController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('categories')
  @HttpCode(HttpStatus.CREATED)
  @ResponseMessage(CATALOG_MESSAGES.CATEGORY_CREATED)
  @ApiOperation({ summary: 'Tạo danh mục' })
  createCategory(@Body() dto: CreateCategoryDto): Promise<CategoryRecord> {
    return this.commandBus.execute(
      new CreateCategoryCommand(
        dto.name,
        dto.parentId ?? null,
        dto.isActive ?? true,
        dto.slug,
      ),
    );
  }

  @Patch('categories/:id')
  @ResponseMessage(CATALOG_MESSAGES.CATEGORY_UPDATED)
  @ApiOperation({ summary: 'Cập nhật tên, danh mục cha, trạng thái danh mục' })
  updateCategory(
    @Param('id', catalogUuidPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryRecord> {
    return this.commandBus.execute(
      new UpdateCategoryCommand(id, {
        name: dto.name,
        parentId: dto.parentId,
        isActive: dto.isActive,
      }),
    );
  }

  @Delete('categories/:id')
  @ResponseMessage(CATALOG_MESSAGES.CATEGORY_DELETED)
  @ApiOperation({ summary: 'Xóa danh mục chưa có sản phẩm hoặc danh mục con' })
  deleteCategory(@Param('id', catalogUuidPipe) id: string): Promise<null> {
    return this.commandBus.execute(new DeleteCategoryCommand(id));
  }

  @Post('brands')
  @HttpCode(HttpStatus.CREATED)
  @ResponseMessage(CATALOG_MESSAGES.BRAND_CREATED)
  @ApiOperation({ summary: 'Tạo thương hiệu' })
  createBrand(@Body() dto: CreateBrandDto): Promise<BrandRecord> {
    return this.commandBus.execute(
      new CreateBrandCommand(dto.name, dto.logoUrl ?? null),
    );
  }

  @Patch('brands/:id')
  @ResponseMessage(CATALOG_MESSAGES.BRAND_UPDATED)
  @ApiOperation({ summary: 'Cập nhật tên, logo thương hiệu' })
  updateBrand(
    @Param('id', catalogUuidPipe) id: string,
    @Body() dto: UpdateBrandDto,
  ): Promise<BrandRecord> {
    return this.commandBus.execute(
      new UpdateBrandCommand(id, { name: dto.name, logoUrl: dto.logoUrl }),
    );
  }

  @Delete('brands/:id')
  @ResponseMessage(CATALOG_MESSAGES.BRAND_DELETED)
  @ApiOperation({ summary: 'Xóa thương hiệu chưa gắn sản phẩm' })
  deleteBrand(@Param('id', catalogUuidPipe) id: string): Promise<null> {
    return this.commandBus.execute(new DeleteBrandCommand(id));
  }
}
