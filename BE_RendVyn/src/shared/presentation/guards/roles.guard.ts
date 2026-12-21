import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  AUTH_ERROR_CODES,
  AUTH_MESSAGES,
} from '../../../modules/auth/domain/auth.constants';
import { DomainError } from '../../domain/domain.error';
import { Role } from '../../domain/role.enum';
import { ROLES_METADATA_KEY } from '../decorators/roles.decorator';
import { AuthenticatedRequest } from '../types/authenticated-request.interface';

/**
 * Kiểm tra vai trò người dùng theo metadata `@Roles(...)` sau khi `JwtAuthGuard` chạy.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userRoles = request.user?.roles ?? [];

    const hasRequiredRole = requiredRoles.some((role) =>
      userRoles.includes(role),
    );
    if (!hasRequiredRole) {
      throw new DomainError(
        AUTH_MESSAGES.FORBIDDEN,
        403,
        AUTH_ERROR_CODES.FORBIDDEN,
      );
    }

    return true;
  }
}
