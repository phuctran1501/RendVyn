import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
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
import { UpdateUserStatusCommand } from '../application/commands/update-user-status.command';
import { ListAdminUsersQuery } from '../application/queries/list-admin-users.query';
import {
  AdminUserItemRecord,
  PaginatedResult,
  UserProfileRecord,
} from '../domain/user.repository.interface';
import { USERS_MESSAGES, USERS_PAGINATION } from '../domain/users.constants';
import { ListAdminUsersQueryDto } from './dto/list-admin-users.query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

@ApiTags('Admin Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/users')
export class AdminUsersController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'ADMIN tìm kiếm và lọc danh sách tài khoản' })
  async listUsers(
    @Query() query: ListAdminUsersQueryDto,
  ): Promise<PaginatedResult<AdminUserItemRecord>> {
    return this.queryBus.execute(
      new ListAdminUsersQuery({
        page: query.page ?? USERS_PAGINATION.DEFAULT_PAGE,
        limit: query.limit ?? USERS_PAGINATION.ADMIN_DEFAULT_LIMIT,
        search: query.search || undefined,
        role: query.role,
        status: query.status,
      }),
    );
  }

  @Patch(':id/status')
  @ResponseMessage(USERS_MESSAGES.USER_STATUS_UPDATED)
  @ApiOperation({ summary: 'ADMIN khóa hoặc mở khóa tài khoản người dùng' })
  async updateUserStatus(
    @CurrentUser('id') adminId: string,
    @Param('id', uuidParamPipe) targetUserId: string,
    @Body() dto: UpdateUserStatusDto,
  ): Promise<UserProfileRecord> {
    return this.commandBus.execute(
      new UpdateUserStatusCommand(
        adminId,
        targetUserId,
        dto.status,
        dto.reason,
      ),
    );
  }
}
