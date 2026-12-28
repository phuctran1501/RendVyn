---
trigger: glob
globs: "BE_*/**"
description: Quy ước backend NestJS Clean Architecture + CQRS gồm phân tầng, response, lỗi, validate, transaction, realtime, upload và gọi AI.
---

# Quy ước backend

Công nghệ và thư viện được phép: `STACK.md`. Phân tầng và danh sách 19 module: `docs/architecture/system-architecture.md`. Quy ước API: `docs/api-spec/api-conventions.md`. Phân quyền và dữ liệu nhạy cảm: rule `security.md`. Schema và migration: rule `database.md`.

**Không thêm thư viện ngoài `STACK.md`.** Mọi code backend đặt trong `BE_RendVyn/` bằng TypeScript.

## Phân tầng (Pragmatic Clean Architecture + CQRS)

Mỗi module trong `BE_RendVyn/src/modules/<module>/` tổ chức thành 4 lớp theo hướng phụ thuộc vào trong (**Dependency Inversion**):

| Lớp                | Thư mục / File                                               | Được làm                                                                                                                                                                                   | Không được làm                                                                    |
| ------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| **Presentation**   | `presentation/*.controller.ts`, `*.gateway.ts`               | Khai báo route REST (`/api/<module>` số nhiều), Swagger decorator, gắn `JwtAuthGuard`/`RolesGuard`, nhận DTO đã qua `ValidationPipe`, gọi `CommandBus` hoặc `QueryBus`, trả response chuẩn | Chứa logic nghiệp vụ `BR-*`, gọi thẳng Prisma hoặc Repository, tự mở transaction  |
| **Application**    | `application/commands/`, `queries/`, `events/`, `dto/`       | Điều phối use case (`CommandHandler` xử lý ghi và điều phối giao dịch qua `IUnitOfWork`; `QueryHandler` đọc dữ liệu tối ưu), kiểm tra quyền sở hữu, phát `DomainEvent` qua `EventBus` | Trả về đối tượng HTTP/Express (`Request`, `Response`), phụ thuộc chi tiết web, hoặc gọi thẳng `PrismaService` để mở transaction |
| **Domain**         | `domain/entities/`, `errors/`, `repositories/*.interface.ts` | Định nghĩa Entity/Aggregate, Value Object, quy tắc chuyển trạng thái thuần, Domain Error và **Repository Interface** (Port)                                                                | Import `@prisma/client`, `@nestjs/*`, `axios`, `stripe` hoặc thư viện hạ tầng     |
| **Infrastructure** | `infrastructure/persistence/`, `adapters/`                   | Triển khai Repository Interface bằng `PrismaService` (hỗ trợ truyền `TransactionContext` từ transaction), triển khai `PrismaUnitOfWork` bọc `prisma.$transaction`, adapter gọi Stripe, Cloudinary, Mail, AI, Redis | Chứa quy tắc nghiệp vụ cốt lõi hay kiểm tra quyền RBAC                            |

- **Tách đọc / ghi (`@nestjs/cqrs`):** Thao tác ghi đi qua `CommandBus`; thao tác đọc danh sách, chi tiết, tìm kiếm, badge đếm và báo cáo đi qua `QueryBus`. Không dùng Event Sourcing hay Read DB tách rời.
- **Chống phụ thuộc vòng:** Các module nghiệp vụ gọi nhau theo 1 chiều bắt buộc hoặc giao tiếp lỏng qua `EventBus`. Các module hạ tầng (`notifications`, `realtime`, `storage`, `mail`, `ai`, `scheduler`) chỉ là module được gọi, **không gọi ngược** (ngoại trừ `scheduler` kích hoạt `CommandBus` của `orders`, `payments`, `rooms`).
- Tên file kebab-case hoặc chuẩn NestJS (`<ten>.command.ts`, `<ten>.handler.ts`, `<ten>.controller.ts`). Tên biến, hàm tiếng Anh. Thông báo trả người dùng tiếng Việt có dấu.

## Response và lỗi

- Mọi response theo `docs/api-spec/api-conventions.md`: `{ success, message, data }`. Danh sách trả `data.items` và `data.pagination`.
- Lỗi trả `{ success: false, message, errorCode?, errors? }` qua Global Exception Filter; không tự bịa response thủ công ở controller/handler.
- Global Exception Filter ánh xạ lỗi Prisma: `P2002` (trùng khóa) → `409`, `P2025` (không tìm thấy) → `404`, `P2003` (sai khóa ngoại) → `400`. Lỗi lạ trả `500` kèm `requestId`, không lộ stack trace.
- Endpoint mới phải có trong `docs/api-spec/api-spec.md` trước khi tính là xong.

## Validate và xác thực

- Mọi body, query, params validate bằng `class-validator` + `class-transformer` qua global `ValidationPipe` (`whitelist: true`).
- Không tin dữ liệu từ client cho những gì BE tự biết: `userId` lấy từ JWT payload, giá tiền và tồn kho lấy từ DB, trạng thái do Domain/`CommandHandler` quyết định.
- Mọi endpoint quản trị và tài nguyên riêng tư kiểm tra đủ 3 lớp: `JwtAuthGuard` (`UserStatus === ACTIVE`) → `RolesGuard` → kiểm tra quyền sở hữu trong Handler (`403` nếu không sở hữu).

## Transaction, idempotency và việc phụ

- Bọc qua `IUnitOfWork` (`PrismaUnitOfWork` dùng `prisma.$transaction` ở Infrastructure) cho mọi thao tác ghi nhiều bảng: đặt hàng tách đơn & giữ `reservedStock` (cập nhật điều kiện `WHERE total_stock - reserved_stock >= quantity`), webhook Stripe `PAID`, hủy đơn / `EXPIRED` & nhả `reservedStock`, bàn giao `SHIPPING` trừ `totalStock`, nhập lại kho khi hoàn hàng, và xử lý `RefundRecord` 2 bước (`PENDING` trước khi gọi Stripe → chỉ `SUCCEEDED` và hoàn tất trả hàng sau khi cổng thanh toán/chuyển khoản `COD` xác nhận thành công; lỗi giữ `FAILED` để thử lại).
- Webhook Stripe `PAID` tới sau khi giao dịch đã `EXPIRED` không mở lại đơn mà tự động gọi Stripe Refund toàn phần (`LATE_PAYMENT_AFTER_EXPIRY`). Đơn hủy trước khi thu tiền chuyển `PaymentStatus = CANCELLED`.
- Chống xử lý trùng bằng ràng buộc duy nhất (`Unique(customerId, idempotencyKey, shopId)` trên `Order`, bảng `ProcessedWebhookEvent` cho webhook Stripe, `idempotencyKey` trên `RefundRecord`). Route `/api/payments/webhook/stripe` phải giữ `rawBody` để xác minh chữ ký.
- Việc phụ (lưu `Notification` 12 mã, đẩy Socket.IO, gửi email, tự hoàn tiền `OrderCancelledEvent`) kích hoạt qua `EventBus` **sau khi transaction commit thành công**; lỗi việc phụ chỉ ghi log, không rollback nghiệp vụ chính.

## Realtime, Upload và dịch vụ ngoài

- **Socket.IO (`RealtimeGateway`):** Dùng cấu hình `transports: ['polling', 'websocket']`, xác thực JWT ở `auth` handshake (`UserStatus === ACTIVE`), join room riêng `user:<userId>`. Khi tài khoản bị `LOCKED` hoặc đăng xuất, chủ động ngắt toàn bộ socket trong room `user:<userId>`.
- **Upload (`storage`):** Tách rõ ảnh công khai (`public-images` qua Cloudinary `<= 5 MB`, `JPEG/PNG/WebP`) và file riêng tư (`private-files` cho hồ sơ xác minh shop, bằng chứng tranh chấp/trả hàng, minh chứng hoàn tiền `COD` — chỉ cấp Signed URL ngắn hạn sau khi kiểm tra quyền); hỗ trợ fallback `STORAGE_DRIVER=local` khi dev offline.
- **AI (`AiModule`):** Gọi qua adapter trong `BE_RendVyn/src/modules/ai/` kèm `AI_TIMEOUT_MS` và câu trả lời fallback; luôn đối chiếu lại `productId`/`variantId` với PostgreSQL trước khi trả về.
- **Cron (`/api/internal/jobs/*`):** Bảo vệ bằng header `x-cron-secret` (`CRON_SECRET`) và viết idempotent.

## Tiện ích có sẵn

<!-- Điền khi đã có code `BE_RendVyn/`: tên file và cách dùng của ResponseInterceptor, GlobalExceptionFilter, PrismaService, JwtAuthGuard, AiModule... -->

- `BE_RendVyn/src/shared/domain/domain.error.ts`: Lớp thuần TS `DomainError(message, statusCode?, errorCode?, errors?)` dùng ở tầng Domain/Application.
- `BE_RendVyn/src/shared/application/unit-of-work.interface.ts`: Token `UNIT_OF_WORK`, kiểu `TransactionContext` và interface `IUnitOfWork`.
- `BE_RendVyn/src/shared/infrastructure/prisma/`: `PrismaService` (kết nối PostgreSQL), `PrismaUnitOfWork` (triển khai `IUnitOfWork` qua `prisma.$transaction`) và `PrismaModule` (export toàn cục `PrismaService` và `UNIT_OF_WORK`).
- `BE_RendVyn/src/shared/presentation/decorators/response-message.decorator.ts`: Decorator `@ResponseMessage('...')` gắn `message` cho `ResponseInterceptor`.
- `BE_RendVyn/src/shared/presentation/interceptors/response.interceptor.ts`: Chuẩn hóa response thành công về `{ success: true, message, data }`.
- `BE_RendVyn/src/shared/presentation/filters/global-exception.filter.ts`: Chuẩn hóa lỗi `{ success: false, message, errorCode?, errors? }`, map Prisma `P2002`/`P2025`/`P2003`, log lỗi `500` kèm `requestId` và ẩn stack trace.
- `BE_RendVyn/src/shared/presentation/pipes/validation-exception.factory.ts`: Chuyển lỗi `class-validator` thành mảng `[{ field, message }]`.
- `BE_RendVyn/src/shared/presentation/middleware/request-id.middleware.ts`: Đọc/tạo `X-Request-Id` trên mọi HTTP request.
- `BE_RendVyn/src/app.setup.ts`: Hàm `configureApp(app)` gắn `helmet`, `cookie-parser`, `trust proxy`, `enableCors`, prefix `/api` và global `ValidationPipe` (dùng chung cho `main.ts` và E2E test).
- `BE_RendVyn/src/modules/health/presentation/health.controller.ts`: Endpoint `GET /api/health` kiểm tra dịch vụ.
- `BE_RendVyn/src/shared/domain/`: Enum dùng chung `Role`, `UserStatus`, `OtpPurpose`, `ProductStatus` (khớp `docs/business/enum.md`).
- `BE_RendVyn/src/shared/presentation/pipes/uuid-param.pipe.ts`: `UuidParamPipe` / `uuidParamPipe` kiểm tra UUID param URL (sai trả `400 INVALID_ID`, chuẩn hóa chữ thường).
- `BE_RendVyn/src/shared/presentation/decorators/`: `@Roles(...roles)` và `@CurrentUser(field?)`.
- `BE_RendVyn/src/shared/presentation/guards/`: `JwtAuthGuard` (xác thực Bearer JWT + kiểm tra `UserStatus === ACTIVE`, trả `403 ACCOUNT_LOCKED`) và `RolesGuard` (kiểm tra vai trò theo `@Roles()`).
- `BE_RendVyn/src/modules/mail/`: `MailModule` (`@Module` export `MAIL_SENDER`), `IMailSender`, `SmtpMailSender` (Mailpit local qua `nodemailer`), template tập trung tại `domain/mail.templates.ts` và hằng số tại `domain/mail.constants.ts`.
- `BE_RendVyn/src/modules/auth/`: `AuthModule` (`@Global()`, export `AUTH_REPOSITORY`, `TOKEN_SERVICE`, `JwtAuthGuard`, `RolesGuard`), 8 endpoint `/api/auth/*`, cookie HttpOnly `rendvyn_refresh_token` (`refresh-cookie.helper.ts`), `UserLoggedOutEvent`.
- `BE_RendVyn/src/modules/users/`: `UsersModule`, 11 endpoint `/api/users/me*` và `/api/admin/users*` (hồ sơ, địa chỉ 2 cấp, wishlist join đầy đủ không N+1, ADMIN khóa/mở tài khoản thu hồi `RefreshToken` và phát `UserStatusChangedEvent` để `T-29` ngắt Socket.IO room `user:<id>`).
