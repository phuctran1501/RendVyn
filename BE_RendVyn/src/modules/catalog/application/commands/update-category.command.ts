import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  CategoryNotFoundError,
  CategoryParentInvalidError,
  CategoryParentNotFoundError,
} from '../../domain/catalog.errors';
import {
  CATEGORY_REPOSITORY,
  CategoryRecord,
  type ICategoryRepository,
  UpdateCategoryInput,
} from '../../domain/category.repository.interface';
import { createsCategoryCycle } from '../catalog.helpers';

export class UpdateCategoryCommand {
  constructor(
    public readonly id: string,
    public readonly changes: UpdateCategoryInput,
  ) {}
}

/**
 * ADMIN sửa tên, danh mục cha, `isActive`. Slug giữ nguyên để không gãy đường dẫn cũ.
 */
@CommandHandler(UpdateCategoryCommand)
export class UpdateCategoryHandler implements ICommandHandler<
  UpdateCategoryCommand,
  CategoryRecord
> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  async execute(command: UpdateCategoryCommand): Promise<CategoryRecord> {
    const { id, changes } = command;

    const current = await this.categoryRepository.findById(id);
    if (!current) {
      throw new CategoryNotFoundError();
    }

    if (changes.parentId) {
      if (changes.parentId === id) {
        throw new CategoryParentInvalidError();
      }
      const parent = await this.categoryRepository.findById(changes.parentId);
      if (!parent) {
        throw new CategoryParentNotFoundError();
      }
      const links = await this.categoryRepository.listLinks();
      if (createsCategoryCycle(id, changes.parentId, links)) {
        throw new CategoryParentInvalidError();
      }
    }

    return this.categoryRepository.update(id, changes);
  }
}
