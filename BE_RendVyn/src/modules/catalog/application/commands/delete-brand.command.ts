import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import {
  BrandInUseError,
  BrandNotFoundError,
} from '../../domain/catalog.errors';
import {
  BRAND_REPOSITORY,
  type IBrandRepository,
} from '../../domain/brand.repository.interface';

export class DeleteBrandCommand {
  constructor(public readonly id: string) {}
}

/**
 * Chỉ xóa thương hiệu chưa gắn sản phẩm nào; ngược lại 409 BRAND_IN_USE.
 */
@CommandHandler(DeleteBrandCommand)
export class DeleteBrandHandler implements ICommandHandler<
  DeleteBrandCommand,
  null
> {
  constructor(
    @Inject(BRAND_REPOSITORY)
    private readonly brandRepository: IBrandRepository,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
  ) {}

  async execute(command: DeleteBrandCommand): Promise<null> {
    await this.unitOfWork.runInTransaction(async (tx) => {
      // Khóa dòng trước khi đếm: gắn sản phẩm mới vào thương hiệu này phải chờ.
      const exists = await this.brandRepository.lockForUpdate(command.id, tx);
      if (!exists) {
        throw new BrandNotFoundError();
      }

      if ((await this.brandRepository.countProducts(command.id, tx)) > 0) {
        throw new BrandInUseError();
      }

      await this.brandRepository.delete(command.id, tx);
    });
    return null;
  }
}
