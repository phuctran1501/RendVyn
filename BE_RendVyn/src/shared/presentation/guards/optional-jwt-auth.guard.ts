import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import {
  AUTH_REPOSITORY,
  type IAuthRepository,
} from '../../../modules/auth/domain/auth.repository.interface';
import {
  type ITokenService,
  TOKEN_SERVICE,
} from '../../../modules/auth/domain/token-service.interface';
import { UserStatus } from '../../domain/user-status.enum';
import { AuthenticatedRequest } from '../types/authenticated-request.interface';

const BEARER_PREFIX = 'Bearer ';

/**
 * Xác thực tùy chọn cho endpoint công khai: token hợp lệ của tài khoản `ACTIVE`
 * thì gắn `request.user`, còn lại coi như khách. Không bao giờ trả `401`.
 */
@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith(BEARER_PREFIX)) {
      return true;
    }

    const token = authHeader.slice(BEARER_PREFIX.length).trim();
    if (!token) {
      return true;
    }

    try {
      const payload = await this.tokenService.verifyAccessToken(token);
      const user = await this.authRepository.findUserById(payload.sub);
      if (user && user.status === UserStatus.ACTIVE) {
        request.user = {
          id: user.id,
          email: user.email,
          roles: user.roles,
          status: user.status,
        };
      }
    } catch {
      // Token sai hoặc hết hạn: xử lý như khách.
    }
    return true;
  }
}
