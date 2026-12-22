import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import {
  CategoryInUseError,
  CategoryNotFoundError,
} from '../../domain/catalog.errors';
import {
  CATEGORY_REPOSITORY,
  type ICategoryRepository,
} from '../../domain/category.repository.interface';

export class DeleteCategoryCommand {
  constructor(public readonly id: string) {}
}

/**
 * Chỉ xóa danh mục chưa có sản phẩm hoặc danh mục con; ngược lại 409 CATEGORY_IN_USE.
 * Kiểm tra và xóa trong cùng transaction.
 */
@CommandHandler(DeleteCategoryCommand)
export class DeleteCategoryHandler implements ICommandHandler<
  DeleteCategoryCommand,
  null
> {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: ICategoryRepository,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<null> {
    await this.unitOfWork.runInTransaction(async (tx) => {
      const category = await this.categoryRepository.findById(command.id, tx);
      if (!category) {
        throw new CategoryNotFoundError();
      }

      const [childCount, productCount] = await Promise.all([
        this.categoryRepository.countChildren(command.id, tx),
        this.categoryRepository.countProducts(command.id, tx),
      ]);
      if (childCount > 0 || productCount > 0) {
        throw new CategoryInUseError();
      }

      await this.categoryRepository.delete(command.id, tx);
    });
    return null;
  }
}
