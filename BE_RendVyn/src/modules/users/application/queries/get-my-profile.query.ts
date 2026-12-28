import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UserNotFoundError } from '../../domain/users.errors';
import {
  type IUserRepository,
  USER_REPOSITORY,
  UserProfileRecord,
} from '../../domain/user.repository.interface';

export class GetMyProfileQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(GetMyProfileQuery)
export class GetMyProfileHandler implements IQueryHandler<
  GetMyProfileQuery,
  UserProfileRecord
> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(query: GetMyProfileQuery): Promise<UserProfileRecord> {
    const profile = await this.userRepository.findProfileById(query.userId);
    if (!profile) {
      throw new UserNotFoundError();
    }
    return profile;
  }
}
