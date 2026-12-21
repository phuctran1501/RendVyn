import { Inject } from '@nestjs/common';
import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../domain/auth.repository.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../domain/token-service.interface';
import { UserLoggedOutEvent } from '../events/user-logged-out.event';

export class LogoutCommand {
  constructor(
    public readonly userId: string,
    public readonly rawRefreshToken: string | undefined,
  ) {}
}

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand, null> {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: LogoutCommand): Promise<null> {
    if (command.rawRefreshToken) {
      const tokenHash = this.tokenService.hashOpaqueValue(
        command.rawRefreshToken,
      );
      await this.authRepository.revokeRefreshTokenByHash(
        command.userId,
        tokenHash,
        new Date(),
      );
    }

    this.eventBus.publish(new UserLoggedOutEvent(command.userId));
    return null;
  }
}
