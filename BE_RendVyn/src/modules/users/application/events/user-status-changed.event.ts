import { UserStatus } from '../../../../shared/domain/user-status.enum';

/**
 * Sự kiện phát ra sau khi ADMIN đổi trạng thái tài khoản (sau khi transaction commit)
 * để module realtime (T-29) ngắt toàn bộ socket trong room `user:<userId>` khi LOCKED.
 */
export class UserStatusChangedEvent {
  constructor(
    public readonly userId: string,
    public readonly status: UserStatus,
    public readonly reason?: string,
  ) {}
}
