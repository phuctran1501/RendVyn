import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BrandAlreadyExistsError } from '../../domain/catalog.errors';
import {
  BRAND_REPOSITORY,
  BrandRecord,
  type IBrandRepository,
} from '../../domain/brand.repository.interface';
import { resolveSlug } from '../catalog.helpers';

export class CreateBrandCommand {
  constructor(
    public readonly name: string,
    public readonly logoUrl: string | null,
  ) {}
}

/**
 * ADMIN tạo thương hiệu dùng chung (BR-CATALOG-01). Slug sinh từ tên.
 */
@CommandHandler(CreateBrandCommand)
export class CreateBrandHandler implements ICommandHandler<
  CreateBrandCommand,
  BrandRecord
> {
  constructor(
    @Inject(BRAND_REPOSITORY)
    private readonly brandRepository: IBrandRepository,
  ) {}

  async execute(command: CreateBrandCommand): Promise<BrandRecord> {
    const slug = resolveSlug(command.name);

    if (await this.brandRepository.existsByNameOrSlug(command.name, slug)) {
      throw new BrandAlreadyExistsError();
    }

    return this.brandRepository.create({
      name: command.name,
      slug,
      logoUrl: command.logoUrl,
    });
  }
}
