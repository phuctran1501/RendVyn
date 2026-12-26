# Task #12 — [FEATURE] Xây dựng module shops (đăng ký mở shop, nộp lại hồ sơ, ADMIN duyệt/tạm khóa)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#12` |
| **Mã task** | `T-12` |
| **Tiêu đề** | `[FEATURE] Xây dựng module shops (đăng ký mở shop, nộp lại hồ sơ, ADMIN duyệt/tạm khóa)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Story / BR** | `US-07` / `BR-AUTH-01`, `BR-CATALOG-04`, `BR-CATALOG-05` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `T-07` (`#7`), `T-11` (`#11`) |
| **Người nhận đề xuất** | `phuctran1501` |
| **Nhánh đề xuất** | `feature/12-shops-module` |

---

## 1. Mục tiêu & Phạm vi

Task `T-12` xây dựng hoàn chỉnh module `shops` trong `BE_RendVyn/` theo Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`), bám sát contract [shops.md](../api-spec/modules/shops.md) và tái sử dụng `PrivateFile` từ module `storage` (`T-11` — `#11`):

- Triển khai đủ **6 endpoint REST**:
  1. `GET /api/shops/:slug` — công khai (`GUEST`+), chỉ trả hồ sơ shop `APPROVED` (kèm `productCount` đếm SP `ACTIVE` và `averageRating`); trạng thái khác trả `404`.
  2. `POST /api/shops/apply` — `CUSTOMER` nộp hồ sơ mở shop (`PENDING_APPROVAL`) kèm `verificationDocFileId` (`PrivateFile` loại `SHOP_VERIFICATION` thuộc `currentUser.id`), gắn liên kết `resourceId` cho `PrivateFile` nếu cần và phát event `ShopPendingApprovalEvent`.
  3. `GET /api/shops/me` — chủ shop lấy thông tin cửa hàng của chính mình (kèm `approvalStatus`, `rejectionReason`, `verificationDocFileId`); chưa có shop trả `404` (`SHOP_NOT_FOUND`).
  4. `PATCH /api/shops/me` — chủ shop cập nhật thông tin (`name`, `description`, `logoUrl`, `provinceCode`, `verificationDocFileId`). Nếu shop đang `REJECTED` thì chuyển về `PENDING_APPROVAL` và phát `ShopPendingApprovalEvent`. Chặn sửa khi `SUSPENDED` (`409`).
  5. `GET /api/admin/shops` — `ADMIN` lấy danh sách shop toàn sàn có phân trang, lọc theo `status` (`ShopApprovalStatus`) và `search`, kèm `owner: { id, email, fullName }`.
  6. `PATCH /api/admin/shops/:id/review` — `ADMIN` duyệt (`APPROVED`), từ chối (`REJECTED`), tạm khóa (`SUSPENDED`) hoặc mở lại (`APPROVED`). Kiểm tra bước chuyển hợp lệ theo [enum.md](../business/enum.md), bổ sung `SELLER` vào `User.roles` khi `APPROVED` trong cùng `prisma.$transaction`, và phát `ShopApprovalUpdatedEvent`.
- Lưu ý **thứ tự route**: khai báo `/api/shops/me` và `/api/shops/apply` **trước** `/api/shops/:slug` trong `ShopsController` để NestJS không bắt `me` làm `:slug`.

### Ngoài phạm vi task này

- Chưa dựng giao diện FE `/account/become-seller`, `/seller/shop`, `/admin/shops`, `/shops/[slug]` (thuộc `T-13` — `#13`).
- Chưa xây bảng `Notification` và Socket.IO của module `notifications` (thuộc `T-29` — `#29`). Ở task này chỉ phát domain event qua `@nestjs/cqrs` `EventBus`.
- Không sửa schema Prisma hay chạy migration mới (`Shop`, `PrivateFile` đã có đủ từ `T-03` và `T-11`).
- Không làm lộ URL công khai hay `storageKey` của `verificationDocFileId` (`BR-CATALOG-05`); client xem file qua `GET /api/storage/private-files/:id`.

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [system-architecture.md](../architecture/system-architecture.md) | Phân tầng 4 lớp Clean Architecture + CQRS |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, phân trang, mã HTTP, `errorCode` |
| [shops.md](../api-spec/modules/shops.md) | Contract chi tiết 6 endpoint `/api/shops/*` và `/api/admin/shops*` |
| [infra.md](../api-spec/modules/infra.md) | Contract `PrivateFile` (`/api/storage/private-files/:id`) |
| [database-design.md](../database/database-design.md) | Schema `Shop`, `User`, `PrivateFile` (`verificationDocFileId`) |
| [business-rules.md](../business/business-rules.md) | `BR-AUTH-01`, `BR-CATALOG-04`, `BR-CATALOG-05` |
| [enum.md](../business/enum.md) | `ShopApprovalStatus` + ma trận chuyển trạng thái, `NotificationType` (`SHOP_PENDING_APPROVAL`, `SHOP_APPROVAL_UPDATED`) |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Quyền `GUEST`, `CUSTOMER`, `SELLER`, `ADMIN` |
| [backend.md](../../.agents/rules/backend.md) | Quy ước code Backend |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |

---

## 3. Kiến trúc 4 lớp & Cấu trúc thư mục

Tuân thủ chiều phụ thuộc `Presentation → Application → Domain ← Infrastructure`:

```text
BE_RendVyn/src/modules/shops/
├── domain/
│   ├── shops.constants.ts                 # Giới hạn độ dài field, ma trận chuyển ShopApprovalStatus, mã lỗi
│   ├── shops.errors.ts                    # DomainError (400, 403, 404, 409)
│   ├── shop-slug.helper.ts                # Sinh slug tiếng Việt không dấu (có thể tái sử dụng quy ước catalog)
│   └── shop.repository.interface.ts       # IShopRepository (public detail, my shop, apply, update, admin list, review + grant SELLER)
├── application/
│   ├── commands/
│   │   ├── apply-shop.command.ts          # Kiểm tra PrivateFile owner + resourceType; tạo shop PENDING_APPROVAL
│   │   ├── update-my-shop.command.ts      # Chặn SUSPENDED; REJECTED → PENDING_APPROVAL khi nộp lại
│   │   └── review-shop.command.ts         # Validate state machine; cấp quyền SELLER khi APPROVED
│   ├── queries/
│   │   ├── get-public-shop-by-slug.query.ts
│   │   ├── get-my-shop.query.ts
│   │   └── list-admin-shops.query.ts
│   └── events/
│       ├── shop-pending-approval.event.ts # EventBus cho T-29 tạo thông báo SHOP_PENDING_APPROVAL
│       └── shop-approval-updated.event.ts # EventBus cho T-29 tạo thông báo SHOP_APPROVAL_UPDATED
├── infrastructure/
│   └── prisma-shop.repository.ts          # Prisma CRUD bảng Shop + kiểm tra PrivateFile + update User.roles
├── presentation/
│   ├── dto/
│   │   ├── apply-shop.dto.ts
│   │   ├── update-my-shop.dto.ts
│   │   ├── list-admin-shops.query.dto.ts
│   │   └── review-shop.dto.ts
│   ├── shops.controller.ts                # /api/shops/apply, /api/shops/me, /api/shops/:slug
│   └── admin-shops.controller.ts          # /api/admin/shops, /api/admin/shops/:id/review
└── shops.module.ts
```

### Khớp chính xác schema `Shop` (`BE_RendVyn/prisma/schema.prisma`)

- `id`, `ownerId` (`@unique`), `name`, `slug` (`@unique`), `description?`, `logoUrl?`, `provinceCode`, **`verificationDocFileId?`** (FK → `PrivateFile.id`), `approvalStatus` (`ShopApprovalStatus`, mặc định `PENDING_APPROVAL`), `rejectionReason?`, `createdAt`, `updatedAt`.
- Lưu ý: tên cột là **`verificationDocFileId`** (không phải `verificationDocId`).

### Chi tiết 6 endpoint & mã lỗi

| Endpoint | Quyền | Response | Lỗi bắt buộc |
| --- | --- | --- | --- |
| `GET /api/shops/:slug` | Công khai | `200`: hồ sơ shop + `productCount` + `averageRating` | `404` (không tồn tại / chưa `APPROVED` / `SUSPENDED`) |
| `POST /api/shops/apply` | `CUSTOMER` | `201`: `Shop` (`PENDING_APPROVAL`) | `400` (`verificationDocFileId` không hợp lệ/sai loại/không thuộc user), `401`, `403`, `409` (`SHOP_ALREADY_EXISTS` hoặc trùng tên/slug) |
| `GET /api/shops/me` | `CUSTOMER` / `SELLER` | `200`: `Shop` của chính user | `401`, `403`, `404` (`SHOP_NOT_FOUND`) |
| `PATCH /api/shops/me` | Chủ shop | `200`: `Shop` sau cập nhật | `400`, `401`, `403`, `404` (chưa có shop), `409` (shop `SUSPENDED` hoặc trùng tên/slug) |
| `GET /api/admin/shops` | `ADMIN` | `200`: `{ items, pagination }` | `401`, `403` |
| `PATCH /api/admin/shops/:id/review` | `ADMIN` | `200`: `Shop` sau duyệt | `400` (thiếu `rejectionReason` `10–500` ký tự khi `REJECTED`/`SUSPENDED`), `401`, `403`, `404`, `409` (bước chuyển không hợp lệ) |

### Ma trận chuyển trạng thái `ShopApprovalStatus` (theo `enum.md`)

- `PENDING_APPROVAL` → `APPROVED`, `REJECTED`
- `APPROVED` → `SUSPENDED`
- `REJECTED` → `PENDING_APPROVAL` *(thực hiện qua `PATCH /api/shops/me` khi chủ shop nộp lại)*
- `SUSPENDED` → `APPROVED`

### Bảo mật & Pitfalls bắt buộc kiểm soát

1. **Xác minh chặt `verificationDocFileId` (hoàn thiện phương án B từ PR #62):**
   - Trong `POST /api/shops/apply` và khi đổi `verificationDocFileId` ở `PATCH /api/shops/me`: kiểm tra bản ghi `PrivateFile` phải tồn tại, `ownerId === currentUser.id`, và `resourceType === 'SHOP_VERIFICATION'`. Không đạt → trả `400`.
   - Sau khi tạo/cập nhật shop thành công trong `prisma.$transaction`, cập nhật `privateFile.resourceId = shop.id` nếu đang là `null` để truy vết rõ ràng.
2. **Thứ tự route NestJS:** `GET /api/shops/me` phải đặt **trước** `GET /api/shops/:slug`.
3. **Cấp quyền `SELLER` nguyên tử:** Khi `ADMIN` chuyển shop sang `APPROVED`, thêm `'SELLER'` vào `User.roles` (tránh trùng lặp nếu mở lại từ `SUSPENDED`) trong cùng `prisma.$transaction`. Không xóa vai trò `CUSTOMER`.
4. **Ẩn sản phẩm khi `SUSPENDED`:** `GET /api/shops/:slug` trả `404`; catalog public (`GET /api/products`, `GET /api/products/:slug`) vốn đã lọc `shop.approvalStatus = 'APPROVED'` nên sản phẩm shop bị khóa sẽ tự động ẩn ngay lập tức.
5. **Migration trên Supabase:** Xác nhận migration `20261224110000_make_private_file_resource_id_nullable` từ `#11` đã chạy `prisma migrate deploy` trên Supabase trước khi test thật luồng upload giấy tờ chưa có `resourceId`.

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Không tự commit/push. Không cài package mới nếu chưa xin phép (task này không cần thêm package mới).

### Bước 1 — Tạo nhánh từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b feature/12-shops-module
```

### Bước 2 — Triển khai module `shops` (4 lớp Clean Architecture + CQRS)

1. `domain/` (`shops.constants.ts`, `shops.errors.ts`, `shop-slug.helper.ts`, `shop.repository.interface.ts`).
2. `infrastructure/` (`prisma-shop.repository.ts`).
3. `application/` (3 commands, 3 queries, 2 events).
4. `presentation/` (DTOs, `ShopsController`, `AdminShopsController`).
5. Đăng ký `ShopsModule` vào `BE_RendVyn/src/app.module.ts`.

### Bước 3 — Kiểm chứng unit test & integration test

```bash
docker compose up -d postgres_test

cd BE_RendVyn
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e -- shops.e2e-spec.ts
cd ..
```

**Phạm vi test bắt buộc (`shops.spec.ts` + `test/shops.e2e-spec.ts`):**
- `POST /api/shops/apply`: `201` (`PENDING_APPROVAL`, gắn `resourceId` vào `PrivateFile`), `400` (`verificationDocFileId` của user khác / sai `resourceType` / không tồn tại), `409` (user đã có shop hoặc trùng tên/slug), `401`.
- `GET /api/shops/me`: `200`, `404` khi chưa nộp hồ sơ, không bị nhầm với `:slug`.
- `GET /api/shops/:slug`: `200` khi `APPROVED`, `404` khi `PENDING_APPROVAL` / `REJECTED` / `SUSPENDED`.
- `PATCH /api/shops/me`: nộp lại từ `REJECTED` → `PENDING_APPROVAL`, `409` khi shop `SUSPENDED`, `400` đổi `verificationDocFileId` của người khác.
- `GET /api/admin/shops`: `403` cho non-`ADMIN`, lọc `status`/`search`.
- `PATCH /api/admin/shops/:id/review`: `400` thiếu `rejectionReason` khi `REJECTED`/`SUSPENDED`, `409` bước chuyển sai (`PENDING_APPROVAL → SUSPENDED`, `REJECTED → APPROVED`, `APPROVED → REJECTED`), `200` duyệt `APPROVED` thêm `'SELLER'` vào `User.roles` (không nhân đôi khi mở lại từ `SUSPENDED`).
- E2E test đọc `TEST_DATABASE_URL` (`5433`), tự dọn dữ liệu sau khi test.

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Đủ 6 endpoint khớp contract [shops.md](../api-spec/modules/shops.md) (URL, method, body, query, response, mã lỗi).
- [ ] Kiểm tra chặt quyền sở hữu `ownerId` + `resourceType === 'SHOP_VERIFICATION'` của `verificationDocFileId` (không lộ URL công khai).
- [ ] Ma trận chuyển trạng thái `ShopApprovalStatus` khớp [enum.md](../business/enum.md); cấp `SELLER` trong `$transaction`.
- [ ] Phát `ShopPendingApprovalEvent` và `ShopApprovalUpdatedEvent` qua `EventBus` sẵn sàng cho `T-29`.
- [ ] Có unit test + integration test Jest + Supertest phủ success + `400/401/403/404/409`.
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` đều xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
