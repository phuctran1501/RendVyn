import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import {
  AUTH_ERROR_CODES,
  AUTH_MESSAGES,
} from '../../../modules/auth/domain/auth.constants';
import { AccountLockedError } from '../../../modules/auth/domain/auth.errors';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../../modules/auth/domain/auth.repository.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../../modules/auth/domain/token-service.interface';
import { DomainError } from '../../domain/domain.error';
import { UserStatus } from '../../domain/user-status.enum';
import { AuthenticatedRequest } from '../types/authenticated-request.interface';

const BEARER_PREFIX = 'Bearer ';

/**
 * Xác thực Bearer JWT Access Token và luôn kiểm tra `UserStatus === ACTIVE` (`BR-AUTH-03`).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith(BEARER_PREFIX)) {
      throw new DomainError(
        AUTH_MESSAGES.UNAUTHORIZED,
        401,
        AUTH_ERROR_CODES.UNAUTHORIZED,
      );
    }

    const token = authHeader.slice(BEARER_PREFIX.length).trim();
    if (!token) {
      throw new DomainError(
        AUTH_MESSAGES.UNAUTHORIZED,
        401,
        AUTH_ERROR_CODES.UNAUTHORIZED,
      );
    }

    let payload: { sub: string };
    try {
      payload = await this.tokenService.verifyAccessToken(token);
    } catch {
      throw new DomainError(
        AUTH_MESSAGES.UNAUTHORIZED,
        401,
        AUTH_ERROR_CODES.UNAUTHORIZED,
      );
    }

    const user = await this.authRepository.findUserById(payload.sub);
    if (!user) {
      throw new DomainError(
        AUTH_MESSAGES.UNAUTHORIZED,
        401,
        AUTH_ERROR_CODES.UNAUTHORIZED,
      );
    }

    if (user.status === UserStatus.LOCKED) {
      throw new AccountLockedError();
    }

    request.user = {
      id: user.id,
      email: user.email,
      roles: user.roles,
      status: user.status,
    };

    return true;
  }
}
