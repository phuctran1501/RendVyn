import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  CategoryParentNotFoundError,
  CategorySlugExistsError,
} from '../../domain/catalog.errors';
import {
  CATEGORY_REPOSITORY,
  CategoryRecord,
  type ICategoryRepository,
} from '../../domain/category.repository.interface';
import { resolveSlug } from '../catalog.helpers';

export class CreateCategoryCommand {
  constructor(
    public readonly name: string,
    public readonly parentId: string | null,
    public readonly isActive: boolean,
    public readonly slug?: string,
  ) {}
}

/**
 * ADMIN tạo danh mục dùng chung (BR-CATALOG-01).
 */
@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler implements ICommandHandler<
  CreateCategoryCommand,
  CategoryRecord
> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(command: CreateCategoryCommand): Promise<CategoryRecord> {
    const slug = resolveSlug(command.name, command.slug);

    if (command.parentId) {
      const parent = await this.categoryRepository.findById(command.parentId);
      if (!parent) {
        throw new CategoryParentNotFoundError();
      }
    }

    if (await this.categoryRepository.existsBySlug(slug)) {
      throw new CategorySlugExistsError();
    }

    return this.categoryRepository.create({
      name: command.name,
      slug,
      parentId: command.parentId,
      isActive: command.isActive,
    });
  }
}
