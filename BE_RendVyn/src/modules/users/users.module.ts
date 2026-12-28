import { Module } from '@nestjs/common';
import { AddWishlistItemHandler } from './application/commands/add-wishlist-item.command';
import { CreateAddressHandler } from './application/commands/create-address.command';
import { DeleteAddressHandler } from './application/commands/delete-address.command';
import { RemoveWishlistItemHandler } from './application/commands/remove-wishlist-item.command';
import { UpdateAddressHandler } from './application/commands/update-address.command';
import { UpdateProfileHandler } from './application/commands/update-profile.command';
import { UpdateUserStatusHandler } from './application/commands/update-user-status.command';
import { GetMyProfileHandler } from './application/queries/get-my-profile.query';
import { ListAdminUsersHandler } from './application/queries/list-admin-users.query';
import { ListMyAddressesHandler } from './application/queries/list-my-addresses.query';
import { ListMyWishlistHandler } from './application/queries/list-my-wishlist.query';
import { ADDRESS_REPOSITORY } from './domain/address.repository.interface';
import { USER_REPOSITORY } from './domain/user.repository.interface';
import { WISHLIST_REPOSITORY } from './domain/wishlist.repository.interface';
import { PrismaAddressRepository } from './infrastructure/prisma-address.repository';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { PrismaWishlistRepository } from './infrastructure/prisma-wishlist.repository';
import { AdminUsersController } from './presentation/admin-users.controller';
import { UsersController } from './presentation/users.controller';

const COMMAND_HANDLERS = [
  UpdateProfileHandler,
  CreateAddressHandler,
  UpdateAddressHandler,
  DeleteAddressHandler,
  AddWishlistItemHandler,
  RemoveWishlistItemHandler,
  UpdateUserStatusHandler,
];

const QUERY_HANDLERS = [
  GetMyProfileHandler,
  ListMyAddressesHandler,
  ListMyWishlistHandler,
  ListAdminUsersHandler,
];

@Module({
  controllers: [UsersController, AdminUsersController],
  providers: [
    ...COMMAND_HANDLERS,
    ...QUERY_HANDLERS,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    {
      provide: ADDRESS_REPOSITORY,
      useClass: PrismaAddressRepository,
    },
    {
      provide: WISHLIST_REPOSITORY,
      useClass: PrismaWishlistRepository,
    },
  ],
})
export class UsersModule {}
