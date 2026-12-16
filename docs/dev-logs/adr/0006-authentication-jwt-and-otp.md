---
status: proposed
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0006: Xác thực JWT tự triển khai trên NestJS kèm OTP email

## Bối cảnh

RENDVYN có 4 vai trò (`GUEST`, `CUSTOMER`, `SELLER`, `ADMIN`) trong đó `CUSTOMER` và `SELLER` có thể cùng tồn tại trên một tài khoản, cần kiểm soát trạng thái tài khoản (`ACTIVE`/`LOCKED`), thu hồi phiên khi khóa tài khoản và xác minh qua email. Frontend (Next.js trên Vercel) và Backend (NestJS trên Render) chạy khác domain.

## Các phương án

1. **JWT tự triển khai trên NestJS (`@nestjs/jwt`, `passport-jwt`, access token ngắn hạn + refresh token xoay vòng lưu hash trong DB) + OTP qua email**
   - Ưu: Kiểm soát hoàn toàn luồng cấp phát, xoay vòng/thu hồi refresh token, gắn chặt với RBAC Guard và bảng `User` trong PostgreSQL; hoạt động ổn định khi FE và BE khác domain; chứng minh tốt năng lực bảo mật backend.
   - Nhược: Phải tự viết các luồng đăng ký, đăng nhập, refresh token, quên mật khẩu và OTP.
2. **Session cookie phía server**
   - Ưu: Thu hồi phiên đơn giản.
   - Nhược: Phức tạp hơn khi cấu hình cross-domain cookie (`SameSite`, CORS) giữa Vercel và Render.
3. **Dịch vụ xác thực ngoài (Supabase Auth / Clerk / Firebase Auth)**
   - Ưu: Có sẵn giao diện đăng nhập và OAuth nhanh.
   - Nhược: Phụ thuộc dịch vụ bên thứ ba, vẫn phải đồng bộ user và tự làm phân quyền RBAC trên DB riêng.

## Quyết định

Chọn **JWT tự triển khai trên NestJS** với access token ngắn hạn, refresh token xoay vòng lưu dạng hash trong DB, kết hợp **OTP qua email** cho xác minh và khôi phục mật khẩu.

## Hệ quả

- **Được:** Chủ động hoàn toàn trong phân quyền RBAC nhiều vai trò, kiểm tra trạng thái `LOCKED`, và không bị ràng buộc vào nhà cung cấp auth ngoài.
- **Mất hoặc rủi ro:** Tăng khối lượng code bảo mật tự viết (hash mật khẩu, hash refresh token, rate limit OTP), cần kiểm thử kỹ và audit bảo mật trước khi hoàn thành.
- **Việc phải làm theo:** Cập nhật `STACK.md`; thiết kế chi tiết bảng token/OTP và guard ở Giai đoạn 3.
