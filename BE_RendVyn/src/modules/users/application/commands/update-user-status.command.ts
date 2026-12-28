import { Inject } from '@nestjs/common';
import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import {
  type IUnitOfWork,
  UNIT_OF_WORK,
} from '../../../../shared/application/unit-of-work.interface';
import { UserStatus } from '../../../../shared/domain/user-status.enum';
import {
  CannotChangeOwnStatusError,
  UserNotFoundError,
  UserStatusUnchangedError,
} from '../../domain/users.errors';
import {
  type IUserRepository,
  USER_REPOSITORY,
  UserProfileRecord,
} from '../../domain/user.repository.interface';
import { UserStatusChangedEvent } from '../events/user-status-changed.event';

export class UpdateUserStatusCommand {
  constructor(
    public readonly adminId: string,
    public readonly targetUserId: string,
    public readonly status: UserStatus,
    public readonly reason?: string,
  ) {}
}

@CommandHandler(UpdateUserStatusCommand)
export class UpdateUserStatusHandler implements ICommandHandler<
  UpdateUserStatusCommand,
  UserProfileRecord
> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: IUnitOfWork,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: UpdateUserStatusCommand): Promise<UserProfileRecord> {
    if (command.adminId === command.targetUserId) {
      throw new CannotChangeOwnStatusError();
    }

    const existing = await this.userRepository.findProfileById(
      command.targetUserId,
    );
    if (!existing) {
      throw new UserNotFoundError();
    }
    if (existing.status === command.status) {
      throw new UserStatusUnchangedError();
    }

    const updated = await this.unitOfWork.runInTransaction(async (tx) => {
      const user = await this.userRepository.updateStatus(
        command.targetUserId,
        command.status,
        tx,
      );

      if (command.status === UserStatus.LOCKED) {
        await this.userRepository.revokeAllRefreshTokens(
          command.targetUserId,
          new Date(),
          tx,
        );
      }

      return user;
    });

    // Phát event sau khi transaction commit để module realtime (T-29) ngắt room user:<id>
    this.eventBus.publish(
      new UserStatusChangedEvent(
        command.targetUserId,
        command.status,
        command.reason,
      ),
    );

    return updated;
  }
}
