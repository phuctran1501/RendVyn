import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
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
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  execute(command: UpdateCategoryCommand): Promise<CategoryRecord> {
    const { changes } = command;

    return this.unitOfWork.runInTransaction(async (tx) => {
      // Đổi danh mục cha: khóa cây để kiểm tra vòng lặp và cập nhật chạy tuần tự.
      if (changes.parentId) {
        await this.categoryRepository.lockHierarchy(tx);
      }

      const current = await this.categoryRepository.findById(command.id, tx);
      if (!current) {
        throw new CategoryNotFoundError();
      }

      if (changes.parentId) {
        const parent = await this.categoryRepository.findById(
          changes.parentId,
          tx,
        );
        if (!parent) {
          throw new CategoryParentNotFoundError();
        }
        // So sánh bằng id lấy từ DB (đã chuẩn hóa), không dùng chuỗi client gửi.
        const links = await this.categoryRepository.listLinks(tx);
        if (
          parent.id === current.id ||
          createsCategoryCycle(current.id, parent.id, links)
        ) {
          throw new CategoryParentInvalidError();
        }
        return this.categoryRepository.update(
          current.id,
          { ...changes, parentId: parent.id },
          tx,
        );
      }

      return this.categoryRepository.update(current.id, changes, tx);
    });
  }
}
