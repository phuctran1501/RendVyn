import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  AdminUserItemRecord,
  type IUserRepository,
  ListAdminUsersFilter,
  PaginatedResult,
  USER_REPOSITORY,
} from '../../domain/user.repository.interface';

export class ListAdminUsersQuery {
  constructor(public readonly filter: ListAdminUsersFilter) {}
}

@QueryHandler(ListAdminUsersQuery)
export class ListAdminUsersHandler implements IQueryHandler<
  ListAdminUsersQuery,
  PaginatedResult<AdminUserItemRecord>
> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(
    query: ListAdminUsersQuery,
  ): Promise<PaginatedResult<AdminUserItemRecord>> {
    return this.userRepository.listAdminUsers(query.filter);
  }
}
