import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResult } from '../../domain/user.repository.interface';
import {
  type IWishlistRepository,
  WISHLIST_REPOSITORY,
  WishlistItemView,
} from '../../domain/wishlist.repository.interface';

export class ListMyWishlistQuery {
  constructor(
    public readonly userId: string,
    public readonly page: number,
    public readonly limit: number,
  ) {}
}

@QueryHandler(ListMyWishlistQuery)
export class ListMyWishlistHandler implements IQueryHandler<
  ListMyWishlistQuery,
  PaginatedResult<WishlistItemView>
> {
  constructor(
    @Inject(WISHLIST_REPOSITORY)
    private readonly wishlistRepository: IWishlistRepository,
  ) {}

  async execute(
    query: ListMyWishlistQuery,
  ): Promise<PaginatedResult<WishlistItemView>> {
    return this.wishlistRepository.listByUserId(
      query.userId,
      query.page,
      query.limit,
    );
  }
}
