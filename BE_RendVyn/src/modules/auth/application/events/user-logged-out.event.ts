/**
 * Sự kiện phát ra sau khi người dùng đăng xuất để module realtime ngắt kết nối socket.
 */
export class UserLoggedOutEvent {
  constructor(public readonly userId: string) {}
}
