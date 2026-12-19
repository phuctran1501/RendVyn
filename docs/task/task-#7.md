# Task #7 — [FEATURE] Xây dựng module auth (đăng ký, OTP email, đăng nhập, refresh rotation, quên MK)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#7` |
| **Mã task** | `T-07` |
| **Tiêu đề** | `[FEATURE] Xây dựng module auth (đăng ký, OTP email, đăng nhập, refresh rotation, quên MK)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Story / BR** | `US-06` / `BR-AUTH-03` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `ADR-0006`, `ADR-0014` |
| **Người nhận** | `lexipit3268` |
| **Nhánh đề xuất** | `feature/7-auth-module` |

---

## 1. Mục tiêu & Phạm vi

Task `T-07` xây dựng hoàn chỉnh module xác thực `auth` và module gửi email nội bộ `mail` trong `BE_RendVyn/` theo Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`):

- Triển khai đủ **8 endpoint REST** đã chốt tại [auth.md](../api-spec/modules/auth.md):
  1. `POST /api/auth/register`
  2. `POST /api/auth/verify-email`
  3. `POST /api/auth/resend-otp`
  4. `POST /api/auth/login`
  5. `POST /api/auth/refresh`
  6. `POST /api/auth/logout`
  7. `POST /api/auth/forgot-password`
  8. `POST /api/auth/reset-password`
- Triển khai module nội bộ **`mail`** theo [infra.md](../api-spec/modules/infra.md): gửi OTP `VERIFY_EMAIL` và `RESET_PASSWORD` qua Mailpit SMTP ở local (`MAIL_DRIVER=smtp`) và thiết kế adapter sẵn sàng cho HTTP API (Resend/Brevo) khi deploy.
- Tuân thủ tuyệt đối **[ADR-0014](../dev-logs/adr/0014-refresh-token-httponly-cookie.md)**:
  - Refresh Token **không bao giờ** nằm trong JSON body; chỉ lưu và đọc qua cookie `rendvyn_refresh_token` (`HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, `Max-Age=7 ngày`, `Secure` khi `NODE_ENV=production`, không đặt `Domain`).
  - Xóa cookie bằng `Set-Cookie` cùng tên, cùng `Path` và `Max-Age=0` khi `logout` hoặc khi `/refresh` trả `401`/`403`.
- Bật middleware `cookie-parser` trong `BE_RendVyn/src/app.setup.ts`.
- Xử lý **`@nestjs/throttler`** lấy đúng IP người dùng thật phía sau Next.js `rewrites` / Render proxy (cấu hình `trust proxy` theo `ADR-0014`, không tin header do client tự gửi).
- Cung cấp **`JwtAuthGuard`**, **`RolesGuard`**, **`@Roles()`**, **`@CurrentUser()`** dùng chung cho toàn bộ module sau (`users`, `shops`, `catalog`, `cart`, `orders`, ...); mỗi request xác thực đều kiểm tra `UserStatus === ACTIVE` (`BR-AUTH-03` → `403 ACCOUNT_LOCKED`).

### Ngoài phạm vi task này

- Chưa dựng `GET /api/users/me` và các API hồ sơ/địa chỉ/wishlist (`T-09`).
- Chưa dựng `Socket.IO` `RealtimeGateway` (module `realtime`); chỉ chuẩn bị interface/event trên `EventBus` (ví dụ `UserLoggedOutEvent`) để sau này `realtime` lắng nghe và ngắt room `user:<userId>`.
- Chưa dựng giao diện `/login`, `/register`, `/forgot-password` (`T-08`).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [STACK.md](../../STACK.md) | Danh sách thư viện được phép (`@nestjs/jwt`, `cookie-parser`, `nodemailer`, `bcrypt`, `@nestjs/throttler`) |
| [system-architecture.md](../architecture/system-architecture.md) | Quy tắc phụ thuộc 4 lớp Clean Architecture + CQRS và `IUnitOfWork` |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, mã HTTP, `errorCode` |
| [auth.md](../api-spec/modules/auth.md) | Nguồn chuẩn 8 endpoint, cookie `rendvyn_refresh_token`, body, response và mã lỗi |
| [infra.md](../api-spec/modules/infra.md) | Contract module nội bộ `mail` và hành vi ngắt Socket.IO khi `logout` |
| [database-design.md](../database/database-design.md) | Schema bảng `User`, `RefreshToken`, `OtpCode`, `UserRoleAssignment` |
| [business-rules.md](../business/business-rules.md) | Quy tắc `BR-AUTH-03` (tài khoản `LOCKED`, OTP, bảo mật phiên) |
| [enum.md](../business/enum.md) | `UserStatus`, `Role`, `OtpPurpose` |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Ma trận quyền 4 vai trò (`GUEST`, `CUSTOMER`, `SELLER`, `ADMIN`) |
| [0006-authentication-jwt-and-otp.md](../dev-logs/adr/0006-authentication-jwt-and-otp.md) | Quyết định Access Token (`15m`) + Refresh Token (`7d`) rotation + OTP email (`5m`) |
| [0014-refresh-token-httponly-cookie.md](../dev-logs/adr/0014-refresh-token-httponly-cookie.md) | Quyết định lưu Refresh Token trong httpOnly cookie & xử lý IP cho throttler |
| [backend.md](../../.agents/rules/backend.md) | Quy ước code Backend và tiện ích sẵn có từ `T-02`–`T-03` |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-08`, `T-09` |

---

## 3. Kiến trúc 4 lớp & Cấu trúc thư mục

Tuân thủ chiều phụ thuộc `Presentation → Application → Domain ← Infrastructure`:

```text
BE_RendVyn/src/
├── shared/
│   └── presentation/
│       ├── decorators/
│       │   ├── roles.decorator.ts
│       │   └── current-user.decorator.ts
│       └── guards/
│           ├── jwt-auth.guard.ts
│           └── roles.guard.ts
└── modules/
    ├── mail/
    │   ├── application/
    │   │   └── mail-sender.interface.ts
    │   ├── infrastructure/
    │   │   └── smtp-mail.sender.ts        # Mailpit local (nodemailer)
    │   └── mail.module.ts
    └── auth/
        ├── domain/
        │   ├── auth.errors.ts             # DomainError + errorCode chuẩn auth.md
        │   ├── auth.repository.interface.ts
        │   ├── password-hasher.interface.ts
        │   └── token-service.interface.ts
        ├── application/
        │   ├── commands/
        │   │   ├── register.command.ts
        │   │   ├── verify-email.command.ts
        │   │   ├── resend-otp.command.ts
        │   │   ├── login.command.ts
        │   │   ├── refresh-token.command.ts
        │   │   ├── logout.command.ts
        │   │   ├── forgot-password.command.ts
        │   │   └── reset-password.command.ts
        │   └── events/
        │       └── user-logged-out.event.ts
        ├── infrastructure/
        │   ├── prisma-auth.repository.ts
        │   ├── bcrypt-password.hasher.ts
        │   └── jwt-token.service.ts
        ├── presentation/
        │   ├── dto/                       # class-validator DTOs cho 8 endpoint
        │   ├── refresh-cookie.helper.ts   # setRefreshCookie / clearRefreshCookie
        │   └── auth.controller.ts
        └── auth.module.ts
```

### Mã lỗi domain bắt buộc (khớp `auth.md`)

| `errorCode` | HTTP | Tình huống |
| --- | :-: | --- |
| `EMAIL_ALREADY_EXISTS` | `409` | Đăng ký trùng email đã tồn tại |
| `OTP_INVALID` | `400` | Sai mã OTP hoặc không khớp `purpose` |
| `OTP_EXPIRED` | `400` | Mã OTP quá hạn `5 phút` |
| `EMAIL_ALREADY_VERIFIED` | `409` | Xác minh hoặc gửi lại `VERIFY_EMAIL` cho email đã xác minh |
| `INVALID_CREDENTIALS` | `401` | Sai email hoặc mật khẩu khi đăng nhập |
| `EMAIL_NOT_VERIFIED` | `403` | Đăng nhập khi `emailVerifiedAt === null` |
| `ACCOUNT_LOCKED` | `403` | Tài khoản có `UserStatus === LOCKED` (`BR-AUTH-03`) |
| `REFRESH_TOKEN_INVALID` | `401` | Thiếu cookie hoặc token sai / đã bị thu hồi |
| `REFRESH_TOKEN_EXPIRED` | `401` | Refresh Token đã quá hạn |

### Thao tác đa bảng bắt buộc bọc `IUnitOfWork`

- `register`: tạo `User` + gán vai trò `CUSTOMER` + tạo `OtpCode` (`VERIFY_EMAIL`).
- `verify-email`: đánh dấu `OtpCode.usedAt` + cập nhật `User.emailVerifiedAt`.
- `resend-otp`: vô hiệu hóa OTP cũ chưa dùng cùng `purpose` + tạo `OtpCode` mới.
- `refresh`: đánh dấu thu hồi `RefreshToken` cũ + tạo `RefreshToken` mới (rotation).
- `reset-password`: đánh dấu `OtpCode.usedAt` + cập nhật `User.passwordHash` + thu hồi **toàn bộ** `RefreshToken` đang hoạt động của user.

---

## 4. Quy tắc bảo mật & chi tiết kỹ thuật quan trọng

- **Băm dữ liệu nhạy cảm:** mật khẩu băm bằng `bcrypt` (cost `>= 10`); Refresh Token và mã OTP **hash bằng SHA-256** trước khi lưu DB (`RefreshToken.tokenHash`, `OtpCode.codeHash`).
- **Cookie `rendvyn_refresh_token` (`ADR-0014`):**
  - `httpOnly: true`, `sameSite: 'strict'`, `path: '/api/auth'`, `maxAge: 7 * 24 * 60 * 60 * 1000`, `secure: process.env.NODE_ENV === 'production'`, **không** truyền `domain`.
  - Xóa cookie bằng đúng `path: '/api/auth'` và `maxAge: 0`.
- **OTP & chống lạm dụng:**
  - Hết hạn `5 phút` (`OTP_EXPIRES_IN=5m`), chỉ gồm `6` chữ số.
  - `resend-otp`: cooldown `60 giây` (`429` nếu chưa hết hạn chờ).
  - Giới hạn số lần nhập sai OTP (`attempts` → `429`).
  - `forgot-password`: **không** tiết lộ email có tồn tại hay không khi trả `200` (giữ đúng message trong `auth.md`; chỉ từ chối `403 ACCOUNT_LOCKED` nếu đúng tài khoản đang bị khóa).
- **Rate limit (`@nestjs/throttler`) qua proxy:** cấu hình `app.set('trust proxy', 1)` (hoặc theo env `TRUST_PROXY`) ở Express adapter để đọc IP thật khi chạy sau Next.js `rewrites` / Render; kiểm tra không cho client giả mạo header `X-Forwarded-For`.
- **Gửi email lỗi:** nếu SMTP/API mail lỗi khi gửi OTP ở `register`, `resend-otp`, `forgot-password`, trả `503` (tránh để user tưởng đã nhận mã).
- **Chuẩn hóa email:** `trim().toLowerCase()` ngay trong DTO/handler.
- **Biến môi trường (`BE_RendVyn/.env.example`):** kiểm tra đủ `JWT_ACCESS_SECRET`, `JWT_ACCESS_EXPIRES_IN=15m`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN=7d`, `OTP_EXPIRES_IN=5m`, `MAIL_DRIVER=smtp`, `MAIL_HOST=localhost`, `MAIL_PORT=1025`, `MAIL_FROM=no-reply@rendvyn.local` (tuyệt đối không ghi bí mật thật).

---

## 5. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Cài thêm package vào `BE_RendVyn/` và tạo/đổi nhánh cần xác nhận trước khi thực hiện. Không tự commit/push.

### Bước 1 — Tạo nhánh từ `develop` và cài gói theo `STACK.md`

```bash
git checkout develop && git pull origin develop
git checkout -b feature/7-auth-module

cd BE_RendVyn
pnpm add @nestjs/jwt cookie-parser nodemailer
pnpm add -D @types/cookie-parser @types/nodemailer
cd ..
```

### Bước 2 — Triển khai theo đúng thứ tự

1. Bật `cookie-parser` và cấu hình `trust proxy` trong `BE_RendVyn/src/app.setup.ts`.
2. Dựng `MailModule` (`smtp-mail.sender.ts` kết nối Mailpit `localhost:1025`).
3. Dựng `AuthModule` đủ 4 lớp (`domain/` → `application/` → `infrastructure/` → `presentation/`).
4. Xuất `JwtAuthGuard`, `RolesGuard`, `@Roles()`, `@CurrentUser()` để các module tiếp theo dùng chung.
5. Cập nhật `BE_RendVyn/.env.example` (nếu thiếu biến `JWT_*`/`OTP_*`/`MAIL_*`) và ghi nhận tiện ích mới vào mục "Tiện ích có sẵn" của `.agents/rules/backend.md` (kèm `node scripts/sync-agents.mjs`).

### Bước 3 — Viết test & kiểm chứng trên Docker local

Đảm bảo `postgres`, `postgres_test` (`5433`) và `mailpit` (`1025`/`8025`) đang chạy:

```bash
docker compose up -d postgres postgres_test mailpit

cd BE_RendVyn
pnpm exec prisma generate
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e
cd ..
```

**Phạm vi integration test bắt buộc (`BE_RendVyn/test/auth.e2e-spec.ts`):**
- `register`: `201` (tạo `User` + `OtpCode`, kiểm tra email tới Mailpit API `http://localhost:8025/api/v1/messages`), `400` sai định dạng, `409 EMAIL_ALREADY_EXISTS`.
- `verify-email`: `200`, `400 OTP_INVALID`, `400 OTP_EXPIRED`, `409 EMAIL_ALREADY_VERIFIED`, `403 ACCOUNT_LOCKED`.
- `resend-otp`: `200`, `429` khi gọi lại trong `60s`, `409 EMAIL_ALREADY_VERIFIED`.
- `login`: `200` (trả `accessToken` trong body, **không** có `refreshToken` trong body; header `Set-Cookie` có `rendvyn_refresh_token`, `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`), `401 INVALID_CREDENTIALS`, `403 EMAIL_NOT_VERIFIED`, `403 ACCOUNT_LOCKED`.
- `refresh`: `200` (xoay vòng token, token cũ không dùng lại được), `401 REFRESH_TOKEN_INVALID` (thiếu/sai cookie hoặc dùng lại token cũ → xóa cookie), `403 ACCOUNT_LOCKED` (→ xóa cookie).
- `logout`: `200` (thu hồi token + xóa cookie), `401` khi thiếu token, `403 ACCOUNT_LOCKED`.
- `forgot-password` & `reset-password`: `200` (không lộ email tồn tại), đổi mật khẩu xong đăng nhập bằng mật khẩu mới thành công và `RefreshToken` cũ bị thu hồi.
- Test dữ liệu phải tự dọn (tiền tố email riêng, xóa sau khi chạy) trên DB test `5433`.

---

## 6. Tiêu chí hoàn thành (Checklist)

- [ ] Đủ 8 endpoint trong [auth.md](../api-spec/modules/auth.md), khớp 100% URL, body, response và `errorCode`.
- [ ] Refresh Token chỉ đi qua cookie `rendvyn_refresh_token` (`HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, `Secure` khi `production`), không bao giờ xuất hiện trong body.
- [ ] `MailModule` gửi thành công OTP qua Mailpit local; không lộ bí mật/mật khẩu trong log hay response.
- [ ] Đã cấu hình `cookie-parser` và `trust proxy` cho `@nestjs/throttler` (`ADR-0014`).
- [ ] Đã có `JwtAuthGuard`, `RolesGuard`, `@Roles()`, `@CurrentUser()` kiểm tra `UserStatus === ACTIVE` (`BR-AUTH-03`).
- [ ] Mọi thao tác ghi nhiều bảng đều dùng `IUnitOfWork`.
- [ ] Integration test Jest + Supertest phủ đầy đủ `200/201`, `400`, `401`, `403`, `404`, `409`, `429` và qua toàn bộ trên DB test `5433`.
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` đều xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
