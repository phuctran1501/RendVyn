import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  ProductNotAvailableError,
  WishlistItemAlreadyExistsError,
} from '../../domain/users.errors';
import {
  CreatedWishlistItem,
  type IWishlistRepository,
  WISHLIST_REPOSITORY,
} from '../../domain/wishlist.repository.interface';

export class AddWishlistItemCommand {
  constructor(
    public readonly userId: string,
    public readonly productId: string,
  ) {}
}

@CommandHandler(AddWishlistItemCommand)
export class AddWishlistItemHandler implements ICommandHandler<
  AddWishlistItemCommand,
  CreatedWishlistItem
> {
  constructor(
    @Inject(WISHLIST_REPOSITORY)
    private readonly wishlistRepository: IWishlistRepository,
  ) {}

  async execute(command: AddWishlistItemCommand): Promise<CreatedWishlistItem> {
    const isActive = await this.wishlistRepository.isProductActive(
      command.productId,
    );
    if (!isActive) {
      throw new ProductNotAvailableError();
    }

    const alreadyExists = await this.wishlistRepository.exists(
      command.userId,
      command.productId,
    );
    if (alreadyExists) {
      throw new WishlistItemAlreadyExistsError();
    }

    return this.wishlistRepository.create(command.userId, command.productId);
  }
}
