# Task #3 — [DB] Khởi tạo Prisma schema đợt 1 (18 enum, 36 model) & prisma/seed.ts

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#3` |
| **Mã task** | `T-03` |
| **Tiêu đề** | `[DB] Khởi tạo Prisma schema đợt 1 (18 enum, 35 model P0-P1) & prisma/seed.ts` |
| **Ưu tiên** | `P0` |
| **Vùng** | `DB` |
| **Story / BR** | `US-06`, `US-08` / `BR-CATALOG-01` |
| **Phụ thuộc** | `T-01` (`#1`), `T-02` (`#2` — khung `BE_RendVyn/`) |
| **Nhánh đề xuất** | `setup/3-prisma-schema-and-seed` |

---

## 1. Mục tiêu & Phạm vi

Task `T-03` dựng toàn bộ tầng CSDL PostgreSQL + Prisma 6 cho `BE_RendVyn/`:

- Cài đặt `prisma@^6` và `@prisma/client@^6` cùng `bcrypt` (phục vụ băm mật khẩu `ADMIN` khi seed).
- Viết đầy đủ `BE_RendVyn/prisma/schema.prisma` khớp 100% [database-design.md](../database/database-design.md) và [enum.md](../business/enum.md) (**18 enum** và **36 model** — lưu ý tiêu đề issue ban đầu ghi `35 model` do trước đó chưa cộng bảng `PrivateFile`).
- Tạo migration đầu tiên (`init_schema`) trên Docker PostgreSQL local (cổng `5434` dev và kiểm chứng deploy lên cổng `5433` test).
- Cài đặt `PrismaService`, `PrismaModule` và **`PrismaUnitOfWork`** (triển khai `IUnitOfWork` ở tầng Infrastructure theo `T-02`, gắn vào `AppModule`).
- Viết `BE_RendVyn/prisma/seed.ts` chạy lặp lại an toàn (idempotent): tạo tài khoản `ADMIN` từ `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD`, bảng `ShippingZoneRate` mặc định và danh mục/thương hiệu mẫu cho `US-08`, `BR-CATALOG-01`.

**Ngoài phạm vi task này:** Không chạy `prisma migrate deploy` lên DB production (chỉ **1 người giữ vai trò DB Lead** chạy sau khi PR được duyệt); không tạo repository nghiệp vụ chi tiết cho từng module (`T-07`+).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và quy trình DB Lead cho nhóm 3 người |
| [STACK.md](../../STACK.md) | Chốt Prisma `6.x`, PostgreSQL, `bcrypt`, `pnpm` |
| [SETUP.md](../../SETUP.md) | Quy trình lệnh Prisma và cấu hình DB local (`5434` / `5433`) |
| [database-design.md](../database/database-design.md) | Từ điển dữ liệu chi tiết 36 model, kiểu dữ liệu, chỉ mục và quy trình migration |
| [enum.md](../business/enum.md) | Định nghĩa chuẩn toàn bộ 18 enum trạng thái và 12 `NotificationType` |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Quyền của `ADMIN` seed ban đầu và các vai trò |
| [system-architecture.md](../architecture/system-architecture.md) | Bảng quyền sở hữu model theo 19 module và thiết kế `PrismaUnitOfWork` |
| [database.md](../../.agents/rules/database.md) | Quy ước schema, lệnh cấm (`migrate reset`, `db push` trên production), viết Repository |
| [backend.md](../../.agents/rules/backend.md) | Quy tắc Infrastructure & mục "Tiện ích có sẵn" |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành và an toàn migration |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-01`, `T-02` và các module `T-07`+ |

---

## 3. Danh sách gói cài đặt (khớp `STACK.md`)

| Gói | Loại | Mục đích |
| --- | --- | --- |
| `@prisma/client@^6` | `dependencies` | ORM client truy vấn PostgreSQL |
| `bcrypt` | `dependencies` | Băm mật khẩu `ADMIN` trong `prisma/seed.ts` (và dùng lại ở `auth`) |
| `prisma@^6` | `devDependencies` | CLI validate, generate, migrate và seed |
| `@types/bcrypt` | `devDependencies` | Kiểu TypeScript cho `bcrypt` |

*(Dùng sẵn `ts-node` đã có trong `BE_RendVyn/` để chạy `prisma/seed.ts`; không cài thêm gói ngoài `STACK.md`.)*

---

## 4. Các bước thực hiện chi tiết (Git Bash)

### Bước 1: Tạo nhánh làm việc từ `main`

```bash
git checkout main
git pull origin main
git checkout -b setup/3-prisma-schema-and-seed
```

### Bước 2: Cài đặt Prisma 6 & `bcrypt` trong `BE_RendVyn/`

*(Trên Windows chạy `pnpm add` với quyền cài gói theo quy định.)*

```bash
cd BE_RendVyn
pnpm add @prisma/client@^6 bcrypt
pnpm add -D prisma@^6 @types/bcrypt
```

### Bước 3: Bổ sung biến DB & Seed vào `BE_RendVyn/.env.example`

Cập nhật `BE_RendVyn/.env.example` bổ sung nhóm biến kết nối DB local (đồng bộ cổng **`5434`** từ `T-01` và **`5433`** cho test) cùng thông tin seed `ADMIN`:

```env
DATABASE_URL=postgresql://postgres:changeme@localhost:5434/rendvyn_dev
DIRECT_URL=postgresql://postgres:changeme@localhost:5434/rendvyn_dev
TEST_DATABASE_URL=postgresql://postgres:changeme@localhost:5433/rendvyn_test
ADMIN_SEED_EMAIL=admin@rendvyn.local
ADMIN_SEED_PASSWORD="CHANGE_ME_LOCAL_ADMIN"
```

- Mỗi thành viên tự đồng bộ giá trị vào `BE_RendVyn/.env` trên máy mình (agent không đọc/sửa `.env`).
- Kiểm tra `git status` để chắc chắn `BE_RendVyn/.env` không bị theo dõi.

### Bước 4: Viết `BE_RendVyn/prisma/schema.prisma`

Khởi tạo `prisma/schema.prisma` (`provider = "postgresql"`, `url = env("DATABASE_URL")`, `directUrl = env("DIRECT_URL")`) khớp 100% [database-design.md](../database/database-design.md) và [enum.md](../business/enum.md):

1. **Quy ước bắt buộc:**
   - Khóa chính `id`: `String @id @default(uuid()) @db.Uuid` (hoặc `@default(uuid())` thống nhất kiểu `UUID`).
   - Tiền tệ `VND`: dùng `Int` (hoặc `BigInt`), tuyệt đối không dùng `Float`.
   - Thời gian: dùng `DateTime` lưu chuẩn `UTC` (`@db.Timestamptz(3)` hoặc `DateTime` chuẩn Postgres).
   - Kích thước vật lý: số nguyên `Int` theo đơn vị `cm` (`BR-CATALOG-07`).
   - Không lưu trạng thái suy ra động (ví dụ `OUT_OF_STOCK`) thành cột tĩnh.
   - Dữ liệu có quan hệ dùng trạng thái ẩn hoặc `deletedAt`, không xóa cứng.
2. **Đầy đủ 18 enum và 36 model:**
   - **18 enum nghiệp vụ + `NotificationType` (khớp 100% [enum.md](../business/enum.md)):** `UserStatus`, `RoomCreationMethod`, `RoomSpaceStatus`, `ScanImageStatus`, `DesignItemOwnership`, `ShopApprovalStatus`, `ProductStatus`, `ProductVariantStatus`, `PaymentMethod`, `PaymentStatus`, `RefundStatus`, `RefundMethod`, `OrderStatus`, `ReturnRequestStatus`, `DiscountType`, `PromotionScope`, `ReviewModerationStatus`, `DisputeStatus` và `NotificationType`. *(Kiểu media/zone/resourceType trong `ProductMedia`, `ShippingZoneRate`, `PrivateFile` dùng theo cột tương ứng trong [database-design.md](../database/database-design.md).)*
   - **36 model:** `User`, `RefreshToken`, `OtpCode`, `Address`, `WishlistItem`, `Shop`, `Category`, `Brand`, `Product`, `ProductVariant`, `ProductMedia`, `Cart`, `CartItem`, `Promotion`, `PromotionUsage`, `Order`, `OrderItem`, `OrderStatusHistory`, `ShippingZoneRate`, `PaymentTransaction`, `PaymentTransactionOrder`, `RefundRecord`, `ProcessedWebhookEvent`, `ReturnRequest`, `ReturnRequestItem`, `Dispute`, `DisputeEvidence`, `Review`, `ReviewReport`, `RoomSpace`, `ScanImage`, `RoomDesign`, `RoomDesignItem`, `SampleRoomSpace`, `Notification`, `PrivateFile`.
3. **Các ràng buộc bất biến & chỉ mục quan trọng:**
   - `Order`: `@@unique([customerId, idempotencyKey, shopId])` (chống trùng đơn khi checkout).
   - `ProcessedWebhookEvent`: `providerEventId String @unique` (chống xử lý trùng webhook Stripe).
   - `CartItem`: `@@unique([cartId, variantId])`.
   - `Review`: `orderItemId String @unique` (1 món trong 1 đơn chỉ đánh giá 1 lần).
   - Đánh `@@index` cho khóa ngoại, cột hay lọc (`status`, `approvalStatus`, `shopId`, `categoryId`, `createdAt`, `expiresAt`).
   - Khi chạy migration đầu tiên, có thể bật extension `pg_trgm` (`CREATE EXTENSION IF NOT EXISTS pg_trgm;`) nếu cần sẵn sàng cho `T-14`.

### Bước 5: Tạo `PrismaService`, `PrismaUnitOfWork` & `PrismaModule`

Tạo tại `BE_RendVyn/src/shared/infrastructure/prisma/`:

1. **`prisma.service.ts`:**
   - `PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy` kết nối/ngắt kết nối sạch khi app khởi động và shutdown.
2. **`prisma-unit-of-work.ts`:**
   - Triển khai `IUnitOfWork` (`BE_RendVyn/src/shared/application/unit-of-work.interface.ts`):
     `runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>` bọc `this.prisma.$transaction(...)`.
3. **`prisma.module.ts`:**
   - `@Global() @Module(...)` export `PrismaService` và cung cấp `{ provide: UNIT_OF_WORK, useClass: PrismaUnitOfWork }` (export cả `UNIT_OF_WORK`).
4. Đăng ký `PrismaModule` vào `AppModule` (và đảm bảo `test/health.e2e-spec.ts` vẫn chạy sạch không phụ thuộc DB thật nếu chưa mock hoặc dùng `TEST_DATABASE_URL`).

### Bước 6: Viết `BE_RendVyn/prisma/seed.ts` (Idempotent)

1. Cấu hình `"prisma": { "seed": "ts-node prisma/seed.ts" }` trong `BE_RendVyn/package.json`.
2. Trong `prisma/seed.ts`:
   - Đọc `ADMIN_SEED_EMAIL` và `ADMIN_SEED_PASSWORD` từ `process.env` (báo lỗi rõ nếu thiếu, không hardcode mật khẩu thật trong code).
   - Băm mật khẩu bằng `bcrypt.hash(..., 10)` và dùng `prisma.user.upsert` tạo tài khoản `ADMIN` (`roles: ['ADMIN']`, `status: 'ACTIVE'`, `emailVerifiedAt: new Date()`).
   - Seed dữ liệu `ShippingZoneRate` mặc định cho các tuyến vận chuyển (`SAME_PROVINCE`, `SAME_REGION`, `CROSS_REGION`) theo [database-design.md](../database/database-design.md) và `BR-ORDER-07`.
   - Seed danh mục (`Category`, ví dụ `Sofa`, `Bàn`, `Ghế`, `Giường ngủ`, `Tủ & Kệ`) và thương hiệu mẫu (`Brand`) bằng `upsert` theo `slug` để `prisma db seed` chạy nhiều lần không trùng lặp và không ghi đè dữ liệu thật.

### Bước 7: Validate, tạo Migration local & chạy Seed

*(Phải được người dùng đồng ý trước khi chạy migration theo quy tắc `database.md`.)*

```bash
# Đảm bảo Docker postgres (5434) và postgres_test (5433) đang chạy
cd BE_RendVyn

pnpm exec prisma validate
pnpm exec prisma generate
pnpm exec prisma migrate dev --name init_schema
pnpm exec prisma db seed
# Chạy seed lần 2 để kiểm chứng idempotent
pnpm exec prisma db seed
```

Kiểm chứng migration lên DB test (`5433`, Git Bash):

```bash
TEST_DATABASE_URL="postgresql://postgres:changeme@localhost:5433/rendvyn_test" \
DATABASE_URL="postgresql://postgres:changeme@localhost:5433/rendvyn_test" \
DIRECT_URL="postgresql://postgres:changeme@localhost:5433/rendvyn_test" \
pnpm exec prisma migrate deploy
```

**Lưu ý an toàn:** Tuyệt đối **không** chạy `prisma migrate reset` hay `prisma db push` trên DB dùng chung/production. Khi PR được duyệt, chỉ **1 thành viên giữ vai trò DB Lead** chạy `prisma migrate deploy` trên production.

### Bước 8: Cập nhật tài liệu đi kèm

1. Mở [backend.md](../../.agents/rules/backend.md), bổ sung `PrismaService`, `PrismaModule`, `PrismaUnitOfWork` vào mục **Tiện ích có sẵn**, rồi chạy `node scripts/sync-agents.mjs`.
2. Cập nhật phiên bản thật của `prisma` / `@prisma/client` (`6.x.y`) vào [STACK.md](../../STACK.md).

---

## 5. Lệnh kiểm chứng (Git Bash)

```bash
cd BE_RendVyn
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e

cd ..
node scripts/sync-agents.mjs --check
gitleaks detect --config .gitleaks.toml --no-git
```

Cuối cùng chạy `/done-check` trước khi tạo PR.

---

## 6. Tiêu chí hoàn thành (Checklist)

- [ ] `BE_RendVyn/prisma/schema.prisma` đủ **18 enum** và **36 model** khớp [database-design.md](../database/database-design.md) & [enum.md](../business/enum.md), giữ đủ ràng buộc `unique` bất biến.
- [ ] `pnpm exec prisma validate` và `pnpm exec prisma generate` thành công, không lỗi schema.
- [ ] Migration `init_schema` chạy sạch trên Docker dev (`5434`) và Docker test (`5433`); **không** đụng DB dùng chung/production.
- [ ] `PrismaService`, `PrismaModule` và `PrismaUnitOfWork` (triển khai `UNIT_OF_WORK`) hoạt động, `lint`/`build`/`test`/`test:e2e` xanh toàn bộ.
- [ ] `prisma/seed.ts` chạy lặp 2 lần không lỗi, seed đúng tài khoản `ADMIN` từ env, `ShippingZoneRate`, `Category` và `Brand`.
- [ ] Đã cập nhật [backend.md](../../.agents/rules/backend.md) (đồng bộ `.claude/`) và phiên bản Prisma vào [STACK.md](../../STACK.md); không lộ bí mật trong `gitleaks`.
- [ ] Chạy `/done-check` đạt [definition-of-done.md](../standards/definition-of-done.md) và có ít nhất 1 thành viên khác duyệt PR trước khi merge vào `main`.
