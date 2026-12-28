import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role.enum';
import { CurrentUser } from '../../../shared/presentation/decorators/current-user.decorator';
import { ResponseMessage } from '../../../shared/presentation/decorators/response-message.decorator';
import { Roles } from '../../../shared/presentation/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/presentation/guards/roles.guard';
import { uuidParamPipe } from '../../../shared/presentation/pipes/uuid-param.pipe';
import { AddWishlistItemCommand } from '../application/commands/add-wishlist-item.command';
import { CreateAddressCommand } from '../application/commands/create-address.command';
import { DeleteAddressCommand } from '../application/commands/delete-address.command';
import { RemoveWishlistItemCommand } from '../application/commands/remove-wishlist-item.command';
import { UpdateAddressCommand } from '../application/commands/update-address.command';
import { UpdateProfileCommand } from '../application/commands/update-profile.command';
import { GetMyProfileQuery } from '../application/queries/get-my-profile.query';
import { ListMyAddressesQuery } from '../application/queries/list-my-addresses.query';
import { ListMyWishlistQuery } from '../application/queries/list-my-wishlist.query';
import { AddressView } from '../domain/address.repository.interface';
import {
  PaginatedResult,
  UserProfileRecord,
} from '../domain/user.repository.interface';
import { USERS_MESSAGES, USERS_PAGINATION } from '../domain/users.constants';
import {
  CreatedWishlistItem,
  WishlistItemView,
} from '../domain/wishlist.repository.interface';
import { AddWishlistItemDto } from './dto/add-wishlist-item.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { ListWishlistQueryDto } from './dto/list-wishlist.query.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Lấy hồ sơ cá nhân của tài khoản hiện tại' })
  async getMe(@CurrentUser('id') userId: string): Promise<UserProfileRecord> {
    return this.queryBus.execute(new GetMyProfileQuery(userId));
  }

  @Patch('me')
  @ResponseMessage(USERS_MESSAGES.PROFILE_UPDATED)
  @ApiOperation({ summary: 'Cập nhật họ tên, SĐT, ảnh đại diện cá nhân' })
  async updateMe(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserProfileRecord> {
    return this.commandBus.execute(new UpdateProfileCommand(userId, dto));
  }

  @Get('me/addresses')
  @Roles(Role.CUSTOMER)
  @ApiOperation({ summary: 'Danh sách địa chỉ nhận hàng của CUSTOMER' })
  async listAddresses(
    @CurrentUser('id') userId: string,
  ): Promise<AddressView[]> {
    return this.queryBus.execute(new ListMyAddressesQuery(userId));
  }

  @Post('me/addresses')
  @HttpCode(HttpStatus.CREATED)
  @Roles(Role.CUSTOMER)
  @ResponseMessage(USERS_MESSAGES.ADDRESS_CREATED)
  @ApiOperation({ summary: 'Thêm địa chỉ nhận hàng 2 cấp mới' })
  async createAddress(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateAddressDto,
  ): Promise<AddressView> {
    return this.commandBus.execute(new CreateAddressCommand(userId, dto));
  }

  @Patch('me/addresses/:id')
  @Roles(Role.CUSTOMER)
  @ResponseMessage(USERS_MESSAGES.ADDRESS_UPDATED)
  @ApiOperation({ summary: 'Sửa địa chỉ nhận hàng hoặc đặt mặc định' })
  async updateAddress(
    @CurrentUser('id') userId: string,
    @Param('id', uuidParamPipe) id: string,
    @Body() dto: UpdateAddressDto,
  ): Promise<AddressView> {
    return this.commandBus.execute(new UpdateAddressCommand(userId, id, dto));
  }

  @Delete('me/addresses/:id')
  @Roles(Role.CUSTOMER)
  @ResponseMessage(USERS_MESSAGES.ADDRESS_DELETED)
  @ApiOperation({ summary: 'Xóa địa chỉ nhận hàng của bản thân' })
  async deleteAddress(
    @CurrentUser('id') userId: string,
    @Param('id', uuidParamPipe) id: string,
  ): Promise<null> {
    return this.commandBus.execute(new DeleteAddressCommand(userId, id));
  }

  @Get('me/wishlist')
  @Roles(Role.CUSTOMER)
  @ApiOperation({ summary: 'Danh sách sản phẩm yêu thích có phân trang' })
  async listWishlist(
    @CurrentUser('id') userId: string,
    @Query() query: ListWishlistQueryDto,
  ): Promise<PaginatedResult<WishlistItemView>> {
    return this.queryBus.execute(
      new ListMyWishlistQuery(
        userId,
        query.page ?? USERS_PAGINATION.DEFAULT_PAGE,
        query.limit ?? USERS_PAGINATION.WISHLIST_DEFAULT_LIMIT,
      ),
    );
  }

  @Post('me/wishlist')
  @HttpCode(HttpStatus.CREATED)
  @Roles(Role.CUSTOMER)
  @ResponseMessage(USERS_MESSAGES.WISHLIST_ADDED)
  @ApiOperation({ summary: 'Thêm sản phẩm ACTIVE vào wishlist' })
  async addWishlistItem(
    @CurrentUser('id') userId: string,
    @Body() dto: AddWishlistItemDto,
  ): Promise<CreatedWishlistItem> {
    return this.commandBus.execute(
      new AddWishlistItemCommand(userId, dto.productId.toLowerCase()),
    );
  }

  @Delete('me/wishlist/:productId')
  @Roles(Role.CUSTOMER)
  @ResponseMessage(USERS_MESSAGES.WISHLIST_REMOVED)
  @ApiOperation({ summary: 'Bỏ sản phẩm khỏi wishlist' })
  async removeWishlistItem(
    @CurrentUser('id') userId: string,
    @Param('productId', uuidParamPipe) productId: string,
  ): Promise<null> {
    return this.commandBus.execute(
      new RemoveWishlistItemCommand(userId, productId),
    );
  }
}
