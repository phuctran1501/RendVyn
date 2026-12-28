import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { WishlistItemNotFoundError } from '../../domain/users.errors';
import {
  type IWishlistRepository,
  WISHLIST_REPOSITORY,
} from '../../domain/wishlist.repository.interface';

export class RemoveWishlistItemCommand {
  constructor(
    public readonly userId: string,
    public readonly productId: string,
  ) {}
}

@CommandHandler(RemoveWishlistItemCommand)
export class RemoveWishlistItemHandler implements ICommandHandler<
  RemoveWishlistItemCommand,
  null
> {
  constructor(
    @Inject(WISHLIST_REPOSITORY)
    private readonly wishlistRepository: IWishlistRepository,
  ) {}

  async execute(command: RemoveWishlistItemCommand): Promise<null> {
    const removed = await this.wishlistRepository.deleteByUserAndProduct(
      command.userId,
      command.productId,
    );
    if (!removed) {
      throw new WishlistItemNotFoundError();
    }
    return null;
  }
}
