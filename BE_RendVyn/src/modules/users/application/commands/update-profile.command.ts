import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUserRepository,
  UpdateProfileInput,
  USER_REPOSITORY,
  UserProfileRecord,
} from '../../domain/user.repository.interface';

export class UpdateProfileCommand {
  constructor(
    public readonly userId: string,
    public readonly input: UpdateProfileInput,
  ) {}
}

@CommandHandler(UpdateProfileCommand)
export class UpdateProfileHandler implements ICommandHandler<
  UpdateProfileCommand,
  UserProfileRecord
> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: UpdateProfileCommand): Promise<UserProfileRecord> {
    return this.userRepository.updateProfile(command.userId, command.input);
  }
}
