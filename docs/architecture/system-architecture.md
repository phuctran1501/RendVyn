---
status: approved
updated: 2026-12-19
---

# Kiến trúc hệ thống

Mô tả cấu trúc tổng thể của nền tảng RENDVYN theo mô hình **Modular Monolith** áp dụng **Pragmatic Clean Architecture + CQRS** (`@nestjs/cqrs`) ở Backend và **Next.js (App Router)** ở Frontend. Công nghệ lấy từ [STACK.md](../../STACK.md), nghiệp vụ lấy từ [business-rules.md](../business/business-rules.md), trạng thái từ [enum.md](../business/enum.md), quyền từ [rbac-matrix.md](rbac-matrix.md). Quy ước API ở [api-conventions.md](../api-spec/api-conventions.md), CSDL ở [database-design.md](../database/database-design.md).

## 1. Tổng quan

```mermaid
flowchart LR
  user(["Người dùng (Desktop / Mobile Camera)"]) -->|"HTTPS"| fe["Frontend: Next.js App Router (Vercel)"]
  fe -->|"HTTPS REST JSON + Socket.IO (polling -> websocket)"| be["Backend API: NestJS Clean Architecture + CQRS (Render)"]
  cron["GitHub Actions Cron (CRON_SECRET)"] -->|"HTTPS POST /api/internal/jobs/*"| be
  be -->|"Prisma ORM"| db[("PostgreSQL (Docker local / Supabase hoặc Neon)")]
  be -->|"Cache / Rate limit (tùy chọn)"| redis[("Redis")]
  be -->|"PaymentIntent, Refund, Webhook"| stripe["Stripe Test Mode"]
  be -->|"Ảnh công khai Phase 1"| cloud["Cloudinary (hoặc local uploads/)"]
  be -->|"Email OTP / Vận hành"| mail["Mailpit (dev) / Resend hoặc Brevo HTTP API"]
  be -->|"Gợi ý thiết kế / Ảnh (AiModule)"| ai["AI Provider (Gemini / OpenAI-compatible)"]
```

## 2. Phân tầng Backend

Mỗi module trong `BE_RendVyn/src/modules/<module>/` tuân thủ 4 lớp theo hướng phụ thuộc vào trong (**Dependency Inversion**):

| Lớp | Thư mục / File | Được làm | Không được làm |
| --- | --- | --- | --- |
| **Presentation** | `presentation/*.controller.ts`, `*.gateway.ts` | Khai báo route REST, Swagger decorator, gắn `JwtAuthGuard`/`RolesGuard`, nhận DTO đã qua `ValidationPipe`, gọi `CommandBus` hoặc `QueryBus`, trả response chuẩn | Chứa logic nghiệp vụ `BR-*`, gọi thẳng Prisma hoặc Repository, tự mở transaction |
| **Application** | `application/commands/`, `queries/`, `events/`, `dto/` | Điều phối use case (`CommandHandler` xử lý ghi và điều phối giao dịch qua `IUnitOfWork` tại `src/shared/application/unit-of-work.interface.ts`; `QueryHandler` đọc dữ liệu tối ưu), kiểm tra quyền sở hữu tài nguyên, phát `DomainEvent` qua `EventBus` | Trả về đối tượng HTTP/Express (`Request`, `Response`), phụ thuộc trực tiếp vào chi tiết framework web, hoặc import trực tiếp `PrismaService` để mở transaction trong `CommandHandler` |
| **Domain** | `domain/entities/`, `errors/`, `repositories/*.interface.ts` | Định nghĩa Entity/Aggregate, Value Object, quy tắc chuyển trạng thái thuần, Domain Error, và **Repository Interface** (Port) | Import `@prisma/client`, `@nestjs/*`, `axios`, `stripe` hoặc bất kỳ thư viện hạ tầng nào |
| **Infrastructure** | `infrastructure/persistence/`, `adapters/` | Triển khai Repository Interface bằng `PrismaService` (hỗ trợ truyền `TransactionContext` từ transaction), triển khai `PrismaUnitOfWork` bọc `prisma.$transaction`, adapter gọi Stripe, Cloudinary, Mail, AI, Redis | Chứa quy tắc nghiệp vụ cốt lõi hay kiểm tra quyền RBAC |

**Quy tắc phụ thuộc:**
- Chiều phụ thuộc: `Presentation` → `Application` → `Domain` ← `Infrastructure` (qua NestJS DI token gắn Interface với Implementation).
- **Tách đọc / ghi (CQRS):** Mọi thao tác làm thay đổi dữ liệu (tạo, sửa, hủy, chuyển trạng thái) đi qua `CommandBus`; mọi thao tác truy vấn danh sách, chi tiết, tìm kiếm, badge đếm, báo cáo đi qua `QueryBus` (được phép đọc trực tiếp qua Prisma Read Repository/Query DAO tối ưu mà không cần dựng đầy đủ Domain Aggregate nặng nề).
- **Chống phụ thuộc vòng:** Các module nghiệp vụ chỉ gọi trực tiếp module khác theo chiều nghiệp vụ bắt buộc hoặc giao tiếp lỏng qua `EventBus` của `@nestjs/cqrs`. Các module hạ tầng (`notifications`, `realtime`, `storage`, `mail`, `ai`, `scheduler`) chỉ là module được gọi, **tuyệt đối không gọi ngược** vào module nghiệp vụ (ngoại trừ `scheduler` kích hoạt `CommandBus` của `orders`, `payments`, `rooms`).

## 3. Danh sách module

Tổng cộng **19 module** (13 module nghiệp vụ + 6 module phụ trợ), bao phủ toàn bộ user story `P0`–`P2`:

### 3.1. Module nghiệp vụ (13 module)

| Module | Giai đoạn | Trách nhiệm | Bảng sở hữu | Gọi module khác / Lắng nghe event | Quy tắc |
| --- | :---: | --- | --- | --- | --- |
| `auth` | P0 | Đăng ký, đăng nhập, cấp/xoay vòng JWT, xác minh & quên mật khẩu bằng OTP email | `RefreshToken`, `OtpCode` | `users`, `mail`, `realtime` *(ngắt socket khi logout)* | `BR-AUTH-03` |
| `users` | P0 | Hồ sơ người dùng, quản lý vai trò, khóa/mở khóa `UserStatus`, địa chỉ nhận hàng (2 cấp), danh sách yêu thích | `User`, `Address`, `WishlistItem` | `realtime` *(ngắt socket khi `LOCKED`)* | `BR-AUTH-01`, `BR-AUTH-03`, `BR-ORDER-03`, `BR-CATALOG-03` |
| `shops` | P0 | Đăng ký mở cửa hàng, hồ sơ xác minh, `ADMIN` duyệt/từ chối/tạm khóa cửa hàng | `Shop` | `users`, `storage`, `EventBus` (`SHOP_PENDING_APPROVAL`, `SHOP_APPROVAL_UPDATED`) | `BR-AUTH-01`, `BR-CATALOG-04`, `BR-CATALOG-05` |
| `catalog` | P0 | Danh mục, thương hiệu, sản phẩm, biến thể, ảnh & mô hình 3D, kiểm duyệt sản phẩm, tìm kiếm FTS/`pg_trgm`, tồn kho `totalStock`/`reservedStock` | `Category`, `Brand`, `Product`, `ProductVariant`, `ProductMedia` | `shops`, `storage`, `ai` *(image search P2/P3)*, `EventBus` (`PRODUCT_APPROVAL_UPDATED`) | `BR-CATALOG-01`..`07`, `BR-INV-01`..`05` |
| `cart` | P0 | Giỏ hàng đa nhà bán hàng, chọn biến thể/nhóm sản phẩm, nhận sản phẩm `TO_BUY` từ thiết kế 3D, chặn tự mua hàng shop mình | `Cart`, `CartItem` | `catalog` | `BR-CART-01`..`03`, `BR-INV-02`, `BR-ORDER-12` |
| `promotions` | P0 | Khuyến mãi `SHOP` và `PLATFORM`, kiểm tra điều kiện, tính & phân bổ giảm giá xuống từng đơn con và từng `OrderItem` | `Promotion`, `PromotionUsage` | `shops` | `BR-PROMO-01`..`05` |
| `orders` | P0 | Đặt hàng tách đơn theo `SELLER`, snapshot giá/`allocatedDiscount`, chống trùng `idempotencyKey`, phí ship theo khu vực, vòng đời `OrderStatus`, vận chuyển thủ công, chặn tự mua | `Order`, `OrderItem`, `OrderStatusHistory`, `ShippingZoneRate` | `users`, `cart`, `catalog`, `promotions`, `EventBus` (`NEW_ORDER_FOR_SELLER`, `ORDER_STATUS_CHANGED`, `ORDER_CANCELLED`) | `BR-ORDER-01`..`12`, `BR-INV-03`..`05` |
| `payments` | P0 | Giao dịch `COD` (1/đơn con) và `ONLINE_SANDBOX` (1 chung qua Stripe Test Mode), webhook `rawBody`, idempotency, hết hạn `EXPIRED`, hoàn tiền `STRIPE`/`MANUAL_BANK_TRANSFER`, xử lý thanh toán muộn sau hết hạn | `PaymentTransaction`, `PaymentTransactionOrder`, `RefundRecord`, `ProcessedWebhookEvent` | `orders`, `catalog`, `EventBus` *(lắng nghe `OrderCancelledEvent` để hoàn tiền; phát `PAYMENT_SUCCEEDED`, `PAYMENT_FAILED`, `NEW_ORDER_FOR_SELLER`)* | `BR-PAY-01`..`06`, `BR-INV-04` |
| `returns` | P0 | Yêu cầu trả hàng & hoàn tiền theo từng món, `SELLER` duyệt/từ chối, xác nhận hoàn hàng về kho, kích hoạt hoàn tiền | `ReturnRequest`, `ReturnRequestItem` | `orders`, `catalog`, `payments`, `storage`, `EventBus` (`RETURN_REQUEST_CREATED`, `RETURN_REFUND_PROCESSED`) | `BR-ORDER-06`, `BR-ORDER-10`, `BR-INV-05`, `BR-PAY-05`, `BR-PAY-06` |
| `disputes` | P0 | Khiếu nại/tranh chấp giữa `CUSTOMER` và `SELLER`, `ADMIN` xem xét và ra quyết định cuối (ép hoàn tiền hoặc giữ quyết định `SELLER`) | `Dispute`, `DisputeEvidence` | `orders`, `returns`, `payments`, `storage`, `EventBus` (`DISPUTE_OPENED`, `DISPUTE_UPDATED`) | `BR-AUTH-02`, `BR-ORDER-10` |
| `reviews` | P0 | Đánh giá 1–5 sao kèm ảnh (sau `COMPLETED`), phản hồi của `SELLER`, báo cáo & kiểm duyệt vi phạm | `Review`, `ReviewReport` | `orders`, `catalog`, `storage` | `BR-REVIEW-01`..`04`, `BR-ORDER-12` |
| `reports` | P0 | Query thống kê doanh thu/đơn hàng/tồn kho (`SELLER`), thống kê toàn sàn và badge đếm `PENDING_REVIEW`/`REPORTED` (`ADMIN`) | *(Chỉ đọc, không sở hữu bảng)* | Đọc tổng hợp qua Prisma Read DAO (`users`, `shops`, `catalog`, `orders`, `payments`, `reviews`, `disputes`) | `BR-REPORT-01`..`02`, `BR-NOTIF-02` |
| `rooms` | P1–P2 | Không gian 3D (`MANUAL_BUILDER`, `IMAGE_UPLOAD`, `GUIDED_SCAN`), phòng mẫu (`ADMIN`), ảnh quét tạm TTL, thiết kế `OWNED`/`TO_BUY`, kiểm tra va chạm, AI gợi ý & chuyển sang giỏ | `RoomSpace`, `ScanImage`, `RoomDesign`, `RoomDesignItem`, `SampleRoomSpace` | `catalog`, `cart`, `storage`, `ai`, `realtime` *(đẩy tiến trình phòng qua Socket.IO, không lưu chuông)* | `BR-ROOM-01`..`05`, `BR-AI-01`..`06`, `BR-DATA-01`..`04`, `BR-SPATIAL-01`..`06` |

### 3.2. Module phụ trợ / hạ tầng (6 module)

| Module | Trách nhiệm | Bảng sở hữu | Ghi chú |
| --- | --- | --- | --- |
| `notifications` | Lắng nghe `EventBus` cho 12 mã `NotificationType`, lưu CSDL, API xem danh sách & đánh dấu đã đọc, gọi `realtime` đẩy tức thì | `Notification` | Không tạo bản ghi chuông cho Toast, `ROOM_*` hay badge đếm (`BR-NOTIF-01`, `BR-NOTIF-02`) |
| `realtime` | Socket.IO Gateway (`transports: ['polling', 'websocket']`), xác thực JWT ở `auth` handshake, join room `user:<userId>`, ngắt socket khi `LOCKED`/logout | *(Không)* | Chỉ đẩy thông báo chuông và tiến trình phòng 3D (`ADR-0010`) |
| `storage` | Tách 2 luồng: `public-images` qua Cloudinary (`<= 5 MB`, JPEG/PNG/WebP) và `private-files` (hồ sơ xác minh shop, bằng chứng tranh chấp/trả hàng, minh chứng hoàn tiền `COD` — chỉ cấp Signed URL ngắn hạn sau kiểm tra quyền); fallback `STORAGE_DRIVER=local` | `PrivateFile` | Không lưu ảnh quét phòng hay tài liệu riêng tư ra URL công khai |
| `mail` | Gửi email OTP và thông báo vận hành qua Mailpit (dev) hoặc Resend/Brevo HTTP API (deploy) | *(Không)* | Chạy ngoài transaction chính (`ADR-0009`) |
| `ai` | `AiModule` dạng adapter (Gemini API / OpenAI-compatible), timeout, structured output JSON, kiểm chứng sản phẩm thật và fallback | *(Không)* | Không làm gián đoạn TMĐT khi AI lỗi (`ADR-0008`) |
| `scheduler` | Chạy job định kỳ (`@nestjs/schedule` dev + endpoint `CRON_SECRET` cho GitHub Actions): đóng đơn `N`/`K` ngày, hết hạn `EXPIRED`, hủy đơn quá hạn xác nhận `48h` / mở tranh chấp quá `3 ngày`, xóa ảnh tạm `PURGED` | *(Không)* | Mọi job idempotent (`ADR-0009`) |

## 4. Luồng chính

### 4.1. Checkout tách đơn đa shop + Thanh toán Stripe Test Mode + Webhook

```mermaid
sequenceDiagram
  autonumber
  actor C as "CUSTOMER (Next.js)"
  actor S as "SELLER"
  participant API as "OrdersController"
  participant CMD as "CreateCheckoutCommand"
  participant DB as "PostgreSQL (Transaction)"
  participant PAY as "Stripe Test Mode"
  participant WH as "StripeWebhookController"
  participant EV as "EventBus & Notifications"

  C->>API: "POST /api/orders/checkout (idempotencyKey, items, vouchers, ONLINE_SANDBOX)"
  API->>CMD: "Execute Command"
  CMD->>DB: "Bắt đầu prisma.$transaction"
  Note over CMD,DB: "Kiểm tra Unique(customerId, idempotencyKey, shopId), cập nhật nguyên tử reservedStock, tính ship + phân bổ mã SHOP/PLATFORM xuống OrderItem"
  DB-->>CMD: "Tạo N Order (PENDING_CONFIRMATION) + 1 PaymentTransaction (PENDING)"
  CMD->>PAY: "Tạo PaymentIntent / CheckoutSession (VND >= 15.000, idempotencyKey)"
  alt "Tạo phiên Stripe thành công"
    PAY-->>CMD: "Trả checkoutUrl / clientSecret"
    CMD-->>C: "201 Created (danh sách đơn con + thông tin thanh toán)"
  else "Stripe lỗi hoặc timeout"
    PAY-->>CMD: "Error / Timeout"
    CMD-->>C: "201 Created kèm paymentStatus PENDING + hướng dẫn gọi lại POST /api/payments/stripe/session (hoặc job EXPIRED nhả kho)"
  end

  PAY->>WH: "POST /api/payments/webhook/stripe (rawBody + signature)"
  WH->>WH: "Xác minh chữ ký & kiểm tra ProcessedWebhookEvent (chống trùng eventId)"
  WH->>DB: "Transaction: PaymentTransaction -> PAID, cho phép SELLER thấy đơn con"
  WH-->>EV: "Phát PaymentSucceededEvent (ngoài transaction)"
  EV-->>C: "Lưu Notification PAYMENT_SUCCEEDED + đẩy Socket.IO"
  EV-->>S: "Lưu Notification NEW_ORDER_FOR_SELLER cho từng SELLER"
```

### 4.2. Trả hàng theo món, Tranh chấp (`ADMIN`) và Hoàn tiền từng phần

```mermaid
sequenceDiagram
  autonumber
  actor C as "CUSTOMER"
  actor S as "SELLER"
  actor A as "ADMIN"
  participant BE as "Returns / Disputes / Payments CQRS"
  participant DB as "PostgreSQL (Transaction)"
  participant STRIPE as "Stripe Test Mode"
  participant EV as "EventBus & Notifications"

  C->>BE: "POST /api/returns (orderId, orderItemId, lý do, ảnh)"
  BE->>DB: "Kiểm tra đơn DELIVERED & chưa hết hạn N ngày -> tạo ReturnRequest (PENDING), tạm dừng đếm N ngày"
  BE-->>EV: "Phát ReturnRequestCreatedEvent -> Notification RETURN_REQUEST_CREATED tới SELLER"

  alt "SELLER chấp thuận hoàn hàng"
    S->>BE: "PATCH /api/seller/returns/:id/approve & /confirm-received"
    BE->>DB: "Transaction Bước 1: cộng lại totalStock, tạo RefundRecord (PENDING, idempotencyKey)"
    alt "Đơn ONLINE_SANDBOX (STRIPE)"
      BE->>STRIPE: "Gọi Stripe Refund một phần = subtotal - allocatedDiscount"
      alt "Stripe thành công"
        STRIPE-->>BE: "Trả providerRefundId"
        BE->>DB: "Transaction Bước 2: RefundRecord -> SUCCEEDED, PaymentStatus -> PARTIALLY_REFUNDED/REFUNDED, ReturnRequest -> COMPLETED"
        BE-->>EV: "Phát ReturnRefundProcessedEvent -> Notification RETURN_REFUND_PROCESSED tới CUSTOMER"
      else "Stripe lỗi / timeout"
        STRIPE-->>BE: "Error"
        BE->>DB: "Cập nhật RefundRecord -> FAILED (chờ ADMIN retry qua /api/admin/refunds/:id/retry)"
      end
    else "Đơn COD đã PAID (MANUAL_BANK_TRANSFER)"
      S->>BE: "Chuyển khoản ngoài hệ thống & gọi POST /api/seller/refunds/:id/confirm-cod kèm proofFileId"
      BE->>DB: "Transaction Bước 2: RefundRecord -> SUCCEEDED, PaymentStatus -> PARTIALLY_REFUNDED/REFUNDED, ReturnRequest -> COMPLETED"
      BE-->>EV: "Phát ReturnRefundProcessedEvent -> Notification RETURN_REFUND_PROCESSED tới CUSTOMER"
    end
  else "SELLER từ chối -> CUSTOMER mở tranh chấp trong K ngày"
    S->>BE: "PATCH /api/returns/:id/reject"
    C->>BE: "POST /api/disputes (returnRequestId, bằng chứng)"
    BE->>DB: "Tạo Dispute (OPEN)"
    BE-->>EV: "Phát DisputeOpenedEvent -> Notification DISPUTE_OPENED tới ADMIN & SELLER"
    A->>BE: "PATCH /api/disputes/:id/resolve (ép hoàn tiền hoặc giữ quyết định SELLER)"
    BE->>DB: "Transaction: Dispute -> RESOLVED, cập nhật hoàn tiền/tồn kho nếu ép hoàn, hoặc đóng luồng sang COMPLETED"
    BE-->>EV: "Phát DisputeUpdatedEvent -> Notification DISPUTE_UPDATED tới CUSTOMER & SELLER"
  end
```

### 4.3. Duyệt mở cửa hàng, đẩy thông báo chuông Realtime và thu hồi socket khi `LOCKED`

```mermaid
sequenceDiagram
  autonumber
  actor S as "SELLER (Socket.IO Client)"
  actor A as "ADMIN"
  participant API as "Shops / Users Controller"
  participant CMD as "CommandHandler & DB"
  participant EV as "EventBus & NotificationsModule"
  participant IO as "RealtimeGateway (Socket.IO)"

  S->>IO: "Kết nối Socket.IO (transports: polling -> websocket, auth.token)"
  IO->>IO: "Xác thực JWT & UserStatus === ACTIVE -> join room user:<sellerId>"

  A->>API: "PATCH /api/admin/shops/:id/review (APPROVED hoặc REJECTED + lý do)"
  API->>CMD: "Execute ReviewShopCommand"
  CMD->>CMD: "Transaction: cập nhật ShopApprovalStatus (+ gán role SELLER nếu APPROVED)"
  CMD-->>EV: "Phát ShopApprovalUpdatedEvent (ngoài transaction)"
  EV->>EV: "Lưu bảng Notification (SHOP_APPROVAL_UPDATED)"
  EV->>IO: "Emit event 'notification:new' tới room user:<sellerId>"
  IO-->>S: "Hiển thị ngay trên chuông (chấm đỏ +1) không cần reload"

  opt "ADMIN khóa tài khoản vi phạm"
    A->>API: "PATCH /api/admin/users/:id/status (LOCKED)"
    API->>CMD: "Thu hồi RefreshToken trong DB -> phát UserLockedEvent"
    CMD->>IO: "Ngắt kết nối ngay toàn bộ socket trong room user:<userId>"
  end
```

### 4.4. Spatial Commerce: Phòng 3D (`CONFIRMED`) → AI gợi ý nội thất thật → Giỏ hàng

```mermaid
sequenceDiagram
  autonumber
  actor C as "CUSTOMER"
  participant FE as "Next.js 3D Workspace"
  participant BE as "Rooms / AI / Cart CQRS"
  participant AI as "AiModule (Adapter)"
  participant DB as "PostgreSQL"

  C->>FE: "Xác nhận kích thước phòng (RoomSpaceStatus = CONFIRMED)"
  C->>FE: "Yêu cầu AI gợi ý bố trí (kích thước, phong cách, ngân sách)"
  FE->>BE: "POST /api/rooms/:id/designs/ai-suggest"
  BE->>DB: "Kiểm tra phòng đã CONFIRMED (chưa xác nhận -> 409) & đọc sản phẩm/biến thể ACTIVE"
  BE->>AI: "Gửi ràng buộc phòng + tập sản phẩm thật (kèm timeout)"
  alt "AI phản hồi hợp lệ"
    AI-->>BE: "JSON danh sách gợi ý"
    BE->>DB: "Xác minh mọi productId/variantId tồn tại, ACTIVE và còn hàng"
    BE-->>FE: "200 OK (phương án bố trí TO_BUY khớp ngân sách)"
  else "AI lỗi hoặc timeout"
    AI-->>BE: "Timeout / Error"
    BE-->>FE: "200 OK kèm cờ fallback (gợi ý lọc theo danh mục/ngân sách không qua AI) — không gián đoạn thiết kế thủ công"
  end
  C->>FE: "Đặt thử, kiểm tra va chạm với đồ OWNED/tường/cửa -> chọn sản phẩm TO_BUY"
  C->>BE: "POST /api/cart/from-design (danh sách itemId đã chọn)"
  BE->>DB: "Kiểm tra trạng thái ACTIVE & availableStock -> thêm vào CartItem"
  BE-->>FE: "200 OK -> FE hiện Toast 'Đã thêm vào giỏ hàng' (không tạo bản ghi chuông)"
```

## 5. Xác thực và phân quyền

- **Cơ chế Token & OTP (cấu hình qua biến môi trường):**
  - **Access Token (JWT):** thời hạn **`15 phút`**, gửi qua header `Authorization: Bearer <token>`, FE chỉ giữ trong bộ nhớ, chứa `sub` (`userId`), danh sách `roles` và `tokenVersion`.
  - **Refresh Token:** thời hạn **`7 ngày`**, lưu dạng **hash** trong bảng `RefreshToken` kèm cơ chế **xoay vòng (rotation)** khi làm mới và thu hồi toàn bộ khi đăng xuất hoặc bị khóa tài khoản. Phía trình duyệt chỉ nằm trong cookie `httpOnly`, FE không đọc được; REST API đi qua `/api/*` trên domain FE, Next.js `rewrites` chuyển tiếp sang BE ([ADR-0014](../dev-logs/adr/0014-refresh-token-httponly-cookie.md)).
  - **OTP Email:** thời hạn **`5 phút`** cho xác minh email và quên mật khẩu; lưu dạng **hash** trong `OtpCode`, giới hạn số lần gửi lại và số lần nhập sai bằng `@nestjs/throttler`.
- **Kiểm tra 3 lớp trên Backend:**
  1. `JwtAuthGuard`: xác thực Access Token và kiểm tra tài khoản đang `UserStatus = ACTIVE` (nếu `LOCKED` từ chối `403 ACCOUNT_LOCKED` theo `BR-AUTH-03`).
  2. `RolesGuard`: đối chiếu vai trò theo [rbac-matrix.md](rbac-matrix.md); một tài khoản có thể giữ đồng thời `CUSTOMER` và `SELLER`.
  3. **Kiểm tra quyền sở hữu (Resource Ownership):** thực hiện trong `CommandHandler` / `QueryHandler` (ví dụ `SELLER` chỉ sửa sản phẩm/đơn hàng của cửa hàng mình, `CUSTOMER` chỉ truy cập phòng 3D, đơn hàng, thông báo của chính mình — vi phạm trả `403`).
- **Bảo mật Realtime (Socket.IO):** Gateway xác thực JWT tại `auth` handshake (kiểm tra `UserStatus === ACTIVE`) rồi join room `user:<userId>`. Khi `LOCKED` hoặc logout, BE ngắt toàn bộ socket trong room đó; khi FE refresh token qua `axiosClient`, client cập nhật ngay `socket.auth.token` để tránh lỗi khi tự kết nối lại.

## 6. Frontend

- **5 vùng giao diện trong Next.js App Router (`FE_RendVyn/src/`):**
  - `(public)` — Trang chủ, danh mục, tìm kiếm, so sánh, chi tiết sản phẩm/cửa hàng, không gian 3D mẫu, đăng nhập/đăng ký/quên mật khẩu và `/403` (`GUEST` & mọi vai trò).
  - `(authenticated)` — Hồ sơ cá nhân (`/account`) và trung tâm thông báo (`/account/notifications`) dùng chung cho mọi tài khoản đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`).
  - `(customer)` — Giỏ hàng, checkout, đơn hàng/trả hàng/tranh chấp của tôi, địa chỉ, yêu thích, đăng ký mở cửa hàng (`/account/become-seller`), không gian 3D cá nhân (yêu cầu vai trò `CUSTOMER`).
  - `(seller)` — Quản lý hồ sơ cửa hàng, sản phẩm/biến thể/tồn kho, đơn hàng/trả hàng/tranh chấp của shop, mã giảm giá shop, doanh thu (yêu cầu vai trò `SELLER` & kiểm tra `ShopApprovalStatus`).
  - `(admin)` — Quản lý tài khoản, duyệt/khóa cửa hàng, duyệt sản phẩm/3D, danh mục/thương hiệu, khuyến mãi nền tảng, xử lý tranh chấp, kiểm duyệt đánh giá, thống kê & badge đếm chờ duyệt (yêu cầu vai trò `ADMIN`).
- **Quy ước kết nối BE & trạng thái:**
  - Next.js chỉ gọi REST API sang `BE_RendVyn/` qua `src/api/<module>Api.ts` dùng chung `axiosClient` (tự gắn Bearer token và hàng đợi refresh 401); **không** viết nghiệp vụ BE hay truy cập CSDL trong Next.js API Routes / Server Actions.
  - Quản lý Server State bằng `TanStack Query`; Form dùng `react-hook-form` + `zod`; Realtime dùng một `SocketProvider` duy nhất (`socket.io-client` với `transports: ['polling', 'websocket']`); hằng số vai trò, trạng thái, đường dẫn đặt tại `src/constants/` khớp `enum.md`.

## 7. Tích hợp bên ngoài

| Dịch vụ | Dùng cho | Biến môi trường (`BE_RendVyn/.env`) | Khi lỗi / hết giờ |
| --- | --- | --- | --- |
| **Stripe Test Mode** | Thanh toán trực tuyến Sandbox, webhook, hoàn tiền toàn phần/một phần | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Giao dịch giữ `PENDING`/`FAILED`, không trừ `totalStock`, cho phép thanh toán lại hoặc chuyển sang `COD`; dùng lớp mock trong Jest |
| **Cloudinary** | Lưu ảnh công khai Phase 1 (sản phẩm, biến thể, đánh giá, logo/ảnh bìa công khai của shop; `<= 5 MB/ảnh`, JPEG/PNG/WebP; tài liệu xác minh shop và bằng chứng trả hàng/tranh chấp đi qua kho riêng tư `PrivateFile`) | `STORAGE_DRIVER`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Trả `502`/`503` kèm thông báo thử lại, không làm hỏng bản ghi chính; dùng `STORAGE_DRIVER=local` khi dev offline hoặc mock trong test |
| **Supabase Storage (S3-compatible)** | Tách 2 bucket theo [ADR-0015](../dev-logs/adr/0015-supabase-storage-s3-compatible.md) *(thay thế [ADR-0013](../dev-logs/adr/0013-3d-model-and-private-storage.md))*: bucket `public` lưu mô hình `.glb`/`.gltf` đã duyệt; bucket `private` lưu `PrivateFile` (cấp Presigned URL ngắn hạn) và prefix `scan-images/` (dọn sau `24h` qua cron `/api/internal/jobs/scan-images-purge`) | `STORAGE_DRIVER`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BUCKET`, `S3_PRIVATE_BUCKET`, `S3_PUBLIC_URL`, `S3_FORCE_PATH_STYLE`, `S3_PRESIGNED_URL_TTL_SECONDS` | Trả `502`/`503` kèm thông báo thử lại; dùng `STORAGE_DRIVER=local` khi dev offline hoặc mock trong Jest |
| **Email (`Mailpit` / `Resend` hoặc `Brevo`)** | Gửi OTP xác minh/quên mật khẩu và email thông báo vận hành | `MAIL_DRIVER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_API_KEY`, `MAIL_FROM` | Gửi OTP lỗi trả `503` báo gửi lại; email thông báo chạy qua `EventBus` ngoài transaction nên không làm lỗi đơn hàng |
| **AI Provider (`AiModule`)** | Gợi ý bố trí & sản phẩm thay thế theo ngân sách; tìm kiếm/tái dựng Phase 2–3 | `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS` | Áp timeout chặt và fallback; **không** làm gián đoạn duyệt hàng, giỏ hàng, thanh toán và thiết kế thủ công (`BR-AI-05`) |
| **Redis (tùy chọn)** | Rate limit, cache tìm kiếm/sản phẩm, dự phòng queue BullMQ Phase 3 | `REDIS_URL` | Khi `REDIS_URL` trống hoặc mất kết nối, tự fallback sang bộ nhớ cục bộ (in-memory) và bỏ qua cache |
| **GitHub Actions Cron** | Kích hoạt job định kỳ khi Render free ngủ (`BR-ORDER-10`, `BR-INV-04`, `BR-DATA-02`) | `CRON_SECRET` | Job thiết kế idempotent nên lần chạy kế tiếp tự xử lý bù các bản ghi đến hạn |

## 8. Xử lý lỗi, log, giao dịch

- **Xử lý lỗi chuẩn hóa:**
  - `DomainError` và `HttpException` đi qua Global Exception Filter trả thống nhất `{ success: false, message, errorCode, errors? }` theo [api-conventions.md](../api-spec/api-conventions.md).
  - Ánh xạ lỗi Prisma tự động: `P2002` (trùng khóa duy nhất) → `409 Conflict`, `P2025` (không tìm thấy bản ghi) → `404 Not Found`, `P2003` (vi phạm khóa ngoại) → `400 Bad Request`.
  - Lỗi hệ thống không mong muốn (500) trả thông điệp an toàn, **không** rò rỉ stack trace hoặc câu truy vấn SQL ra client.
- **Logging:** Gắn `requestId` (`X-Request-Id`) cho mọi request HTTP và log JSON có cấu trúc; tuyệt đối không ghi mật khẩu, JWT, `CRON_SECRET` hay API key vào log.
- **Các thao tác bắt buộc chạy qua `IUnitOfWork` (`PrismaUnitOfWork` bọc `prisma.$transaction`):**
  1. Đặt hàng tách đơn (`orders`) + kiểm tra/giữ `reservedStock` nguyên tử (`WHERE total_stock - reserved_stock >= quantity`) + xóa các món đã đặt khỏi `CartItem` + tăng `PromotionUsage`.
  2. Webhook Stripe `PAID` (`payments`) + cập nhật trạng thái thanh toán của các đơn con liên kết + ghi nhận `eventId` chống xử lý trùng.
  3. Hủy đơn trước `SHIPPING` hoặc hết hạn thanh toán `EXPIRED` (`orders` / `payments`) + nhả `reservedStock`.
  4. Bàn giao vận chuyển `PREPARING → SHIPPING` (`orders`) + giảm đồng thời `reservedStock` và `totalStock`.
  5. Nhập lại tồn kho khi hoàn hàng (`returns` / `orders`: `RETURNED_TO_SELLER` hoặc `ITEM_RETURNED`) + tăng `totalStock`.
  6. Ghi nhận hoàn tiền `RefundRecord` và cập nhật `PaymentStatus` (`PARTIALLY_REFUNDED` / `REFUNDED`).
- **Tác vụ phụ ngoài transaction:** Ghi thông báo trên chuông (`Notification`), phát Socket.IO (`RealtimeGateway`) và gửi email (`MailModule`) được kích hoạt qua `EventBus` **sau khi transaction commit thành công**; lỗi của tác vụ phụ chỉ ghi log cảnh báo và không rollback giao dịch chính.

## Chưa chốt

- **Hạng mục kỹ thuật chưa chốt kế thừa từ `STACK.md`:** Nhà cung cấp AI cụ thể & cơ chế tìm kiếm bằng hình ảnh (`pgvector`); chọn giữa Supabase vs Neon và Resend vs Brevo khi deploy. *(Thư viện 3D FE và lưu trữ Supabase Storage S3-compatible đã chốt ở [ADR-0012](../dev-logs/adr/0012-frontend-3d-library.md) và [ADR-0015](../dev-logs/adr/0015-supabase-storage-s3-compatible.md).)*
- **Chi tiết Phase 3 (tái dựng ảnh 3D):** Quy trình gọi hàng đợi BullMQ (Redis) nếu tác vụ AI tái dựng ảnh vượt ngưỡng thời gian request HTTP thông thường sẽ chốt trước khi triển khai Phase 3.
