import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  BrandAlreadyExistsError,
  BrandNotFoundError,
} from '../../domain/catalog.errors';
import {
  BRAND_REPOSITORY,
  BrandRecord,
  type IBrandRepository,
  UpdateBrandInput,
} from '../../domain/brand.repository.interface';

export class UpdateBrandCommand {
  constructor(
    public readonly id: string,
    public readonly changes: UpdateBrandInput,
  ) {}
}

/**
 * ADMIN sửa tên, logo thương hiệu. Slug giữ nguyên để không gãy đường dẫn cũ.
 */
@CommandHandler(UpdateBrandCommand)
export class UpdateBrandHandler implements ICommandHandler<
  UpdateBrandCommand,
  BrandRecord
> {
  constructor(
    @Inject(BRAND_REPOSITORY)
    private readonly brandRepository: IBrandRepository,
  ) {}

  async execute(command: UpdateBrandCommand): Promise<BrandRecord> {
    const { id, changes } = command;

    const current = await this.brandRepository.findById(id);
    if (!current) {
      throw new BrandNotFoundError();
    }

    if (
      changes.name !== undefined &&
      (await this.brandRepository.existsByNameOrSlug(changes.name, null, id))
    ) {
      throw new BrandAlreadyExistsError();
    }

    return this.brandRepository.update(id, changes);
  }
}
