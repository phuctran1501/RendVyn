# Task #9 — [FEATURE] Xây dựng module users (hồ sơ, địa chỉ 2 cấp, wishlist, ADMIN khóa/mở tài khoản)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#9` |
| **Mã task** | `T-09` |
| **Tiêu đề** | `[FEATURE] Xây dựng module users (hồ sơ, địa chỉ 2 cấp, wishlist, ADMIN khóa/mở tài khoản)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Story / BR** | `US-06`, `US-09`, `US-12` / `BR-AUTH-03`, `BR-CATALOG-04` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `T-07` (`#7`) |
| **Người nhận đề xuất** | `lexipit3268` |
| **Nhánh đề xuất** | `feature/9-users-module` |

---

## 1. Mục tiêu & Phạm vi

Task `T-09` xây dựng hoàn chỉnh module `users` trong `BE_RendVyn/` theo Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`), bám sát contract [users.md](../api-spec/modules/users.md):

- Triển khai đủ **11 endpoint REST**:
  1. `GET /api/users/me` — lấy hồ sơ cá nhân (`id`, `email`, `fullName`, `phone`, `avatarUrl`, `roles`, `status`, `emailVerifiedAt`). **Giải quyết ngay lỗi `404` khi `AuthContext.tsx` phía FE khôi phục phiên đăng nhập lúc reload trang.**
  2. `PATCH /api/users/me` — cập nhật `fullName`, `phone`, `avatarUrl` (không cho phép tự sửa `roles` hoặc `status`).
  3. `GET /api/users/me/addresses` — lấy danh sách địa chỉ nhận hàng của `CUSTOMER`, sắp xếp `isDefault` lên đầu.
  4. `POST /api/users/me/addresses` — thêm địa chỉ nhận hàng 2 cấp (`provinceCode`, `wardName`, `streetAddress`; `districtName` tùy chọn). Nếu là địa chỉ đầu tiên thì tự đặt `isDefault: true`.
  5. `PATCH /api/users/me/addresses/:id` — sửa địa chỉ của chính mình; khi `isDefault: true`, tự đặt `false` cho các địa chỉ còn lại trong `prisma.$transaction`.
  6. `DELETE /api/users/me/addresses/:id` — xóa địa chỉ nhận hàng của chính mình.
  7. `GET /api/users/me/wishlist` — danh sách sản phẩm yêu thích có phân trang kèm `minPriceVnd`, `isInStock` (tính động từ biến thể `ACTIVE`: `totalStock - reservedStock > 0`), `status`, `shop`.
  8. `POST /api/users/me/wishlist` — thêm sản phẩm `ACTIVE` vào wishlist (chống trùng `Unique(userId, productId)`).
  9. `DELETE /api/users/me/wishlist/:productId` — bỏ sản phẩm khỏi wishlist.
  10. `GET /api/admin/users` — `ADMIN` tìm kiếm/lọc toàn bộ tài khoản (`page`, `limit`, `search`, `role`, `status`).
  11. `PATCH /api/admin/users/:id/status` — `ADMIN` khóa (`LOCKED`) hoặc mở khóa (`ACTIVE`) tài khoản. Khi chuyển `LOCKED`, thu hồi toàn bộ `RefreshToken` của user trong cùng `prisma.$transaction` và phát domain event `UserStatusChangedEvent` để lớp realtime ngắt Socket.IO room `user:<userId>`.
- Bảo vệ toàn bộ endpoint bằng `JwtAuthGuard` (đã có từ `T-07`, tự chặn `403 ACCOUNT_LOCKED`) và `RolesGuard` + `@Roles(...)`.

### Ngoài phạm vi task này

- Chưa dựng giao diện FE `/account`, `/account/addresses`, `/account/wishlist`, `/admin/users` (thuộc `T-10` — `#10`).
- Chưa xây Socket.IO Gateway của module `notifications` (thuộc `T-29` — `#29`). Ở task này chỉ phát `UserStatusChangedEvent` qua `@nestjs/cqrs` `EventBus` (hoặc port `IUserSessionRevoker`) để `T-29` lắng nghe và ngắt kết nối `user:<id>` ngay khi hoàn thiện.
- Không sửa schema Prisma hay chạy migration mới (`User`, `Address`, `WishlistItem`, `RefreshToken` đã có đủ từ `T-03`).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [system-architecture.md](../architecture/system-architecture.md) | Phân tầng 4 lớp Clean Architecture + CQRS |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, phân trang, mã HTTP, `errorCode` |
| [users.md](../api-spec/modules/users.md) | Contract chi tiết 11 endpoint `/api/users/*` và `/api/admin/users*` |
| [infra.md](../api-spec/modules/infra.md) | Lưu ý URL ảnh đại diện từ `/api/storage/public-images` |
| [database-design.md](../database/database-design.md) | Schema `User`, `Address`, `WishlistItem`, `RefreshToken` |
| [business-rules.md](../business/business-rules.md) | `BR-AUTH-03` (khóa tài khoản/thu hồi phiên), `BR-CATALOG-04` (sản phẩm hiển thị) |
| [enum.md](../business/enum.md) | Enum `UserStatus` (`ACTIVE`, `LOCKED`), `ProductStatus` |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Phân quyền `CUSTOMER`, `SELLER`, `ADMIN` |
| [backend.md](../../.agents/rules/backend.md) | Quy ước code Backend |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |

---

## 3. Kiến trúc 4 lớp & Cấu trúc thư mục

Tuân thủ chiều phụ thuộc `Presentation → Application → Domain ← Infrastructure`:

```text
BE_RendVyn/src/modules/users/
├── domain/
│   ├── users.constants.ts                 # Giới hạn phân trang, độ dài field, mã lỗi
│   ├── users.errors.ts                    # DomainError (400, 403, 404, 409)
│   ├── user.repository.interface.ts       # IUserRepository (profile, admin list, updateStatus + revoke tokens)
│   ├── address.repository.interface.ts    # IAddressRepository (CRUD + setDefault trong transaction)
│   └── wishlist.repository.interface.ts   # IWishlistRepository (list kèm Product/Shop, add, remove)
├── application/
│   ├── commands/
│   │   ├── update-profile.command.ts
│   │   ├── create-address.command.ts
│   │   ├── update-address.command.ts
│   │   ├── delete-address.command.ts
│   │   ├── add-wishlist-item.command.ts
│   │   ├── remove-wishlist-item.command.ts
│   │   └── update-user-status.command.ts  # Chặn tự khóa chính mình; phát UserStatusChangedEvent
│   ├── queries/
│   │   ├── get-my-profile.query.ts
│   │   ├── list-my-addresses.query.ts
│   │   ├── list-my-wishlist.query.ts
│   │   └── list-admin-users.query.ts
│   └── events/
│       └── user-status-changed.event.ts   # EventBus để T-29 ngắt Socket.IO room user:<id>
├── infrastructure/
│   ├── prisma-user.repository.ts
│   ├── prisma-address.repository.ts
│   └── prisma-wishlist.repository.ts
├── presentation/
│   ├── dto/
│   │   ├── update-profile.dto.ts
│   │   ├── create-address.dto.ts
│   │   ├── update-address.dto.ts
│   │   ├── add-wishlist-item.dto.ts
│   │   ├── list-wishlist.query.dto.ts
│   │   ├── list-admin-users.query.dto.ts
│   │   └── update-user-status.dto.ts
│   ├── users.controller.ts                # /api/users/me*
│   └── admin-users.controller.ts          # /api/admin/users*
└── users.module.ts
```

### Khớp chính xác schema Prisma (`BE_RendVyn/prisma/schema.prisma`)

- `User`: `id`, `email`, `passwordHash` (**tuyệt đối không trả ra API**), `fullName`, `phone`, `avatarUrl`, `roles` (`String[]`), `status` (`UserStatus`), `emailVerifiedAt`, `createdAt`, `updatedAt`.
- `Address`: `id`, `userId`, `recipientName`, `phone`, `provinceCode`, `districtName` (nullable), `wardName`, `streetAddress`, `isDefault`.
- `WishlistItem`: `id`, `userId`, `productId`, `createdAt`, `@@unique([userId, productId])`.
- `RefreshToken`: `userId`, `revokedAt` (cập nhật `revokedAt = new Date()` cho mọi token chưa revoke khi `status` chuyển `LOCKED`).

### Chi tiết 11 endpoint & mã lỗi

| Endpoint | Quyền | Response | Lỗi bắt buộc |
| --- | --- | --- | --- |
| `GET /api/users/me` | Đã đăng nhập | `200`: hồ sơ cá nhân | `401`, `403` (`ACCOUNT_LOCKED`) |
| `PATCH /api/users/me` | Đã đăng nhập | `200`: hồ sơ sau cập nhật | `400`, `401`, `403` |
| `GET /api/users/me/addresses` | `CUSTOMER` | `200`: mảng `Address` (`isDefault` trước) | `401`, `403` |
| `POST /api/users/me/addresses` | `CUSTOMER` | `201`: `Address` vừa tạo | `400`, `401`, `403` |
| `PATCH /api/users/me/addresses/:id` | `CUSTOMER` (chủ sở hữu) | `200`: `Address` đã cập nhật | `400`, `401`, `403`, `404` |
| `DELETE /api/users/me/addresses/:id` | `CUSTOMER` (chủ sở hữu) | `200`: `{ data: null }` | `400`, `401`, `403`, `404` |
| `GET /api/users/me/wishlist` | `CUSTOMER` | `200`: `{ items, pagination }` | `401`, `403` |
| `POST /api/users/me/wishlist` | `CUSTOMER` | `201`: `{ id, productId }` | `400`, `401`, `403`, `404` (SP không tồn tại/không `ACTIVE`), `409` (trùng) |
| `DELETE /api/users/me/wishlist/:productId` | `CUSTOMER` | `200`: `{ data: null }` | `400`, `401`, `403`, `404` |
| `GET /api/admin/users` | `ADMIN` | `200`: `{ items, pagination }` | `401`, `403` |
| `PATCH /api/admin/users/:id/status` | `ADMIN` | `200`: user sau cập nhật | `400` (tự khóa chính mình), `401`, `403`, `404`, `409` (trạng thái không đổi) |

### Bảo mật & Pitfalls bắt buộc kiểm soát

1. **Không lộ dữ liệu nhạy cảm:** Mọi query `User` dùng `select` tường minh, **không** bao giờ trả `passwordHash`.
2. **Kiểm tra quyền sở hữu địa chỉ:** Khi `PATCH`/`DELETE /api/users/me/addresses/:id`, nếu bản ghi tồn tại nhưng `userId !== currentUser.id` phải trả `403` (không trả `404` lẫn lộn).
3. **Địa chỉ mặc định nguyên tử:** Dùng `prisma.$transaction` khi tạo địa chỉ đầu tiên hoặc cập nhật `isDefault: true` (reset các địa chỉ khác của cùng `userId` về `false`).
4. **Cấm leo thang đặc quyền:** `UpdateProfileDto` chỉ nhận `fullName`, `phone`, `avatarUrl` (whitelist DTO qua `ValidationPipe` toàn cục).
5. **Khóa tài khoản an toàn:** Chặn `ADMIN` tự đổi `status` của chính mình (`400`). Khi chuyển `ACTIVE → LOCKED`, cập nhật `User.status = LOCKED` và `RefreshToken.revokedAt = new Date()` (với `revokedAt: null`) trong cùng `prisma.$transaction`, sau đó `eventBus.publish(new UserStatusChangedEvent(userId, status, reason))`.
6. **Xác thực UUID param:** Dùng `ParseUUIDPipe` (hoặc `UuidParamPipe` có sẵn trong `BE_RendVyn/src/modules/catalog/presentation/uuid-param.pipe.ts` — cân nhắc chuyển sang `src/shared/` nếu cần tái sử dụng mà không tạo phụ thuộc chéo giữa module).

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Không tự commit/push. Không cài package mới nếu chưa xin phép (task này không cần thêm package mới).

### Bước 1 — Tạo nhánh từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b feature/9-users-module
```

### Bước 2 — Triển khai module `users` (4 lớp Clean Architecture + CQRS)

1. `domain/` (`users.constants.ts`, `users.errors.ts`, 3 repository interfaces).
2. `infrastructure/` (`prisma-user.repository.ts`, `prisma-address.repository.ts`, `prisma-wishlist.repository.ts`).
3. `application/` (7 commands, 4 queries, `UserStatusChangedEvent`).
4. `presentation/` (DTOs, `UsersController`, `AdminUsersController`).
5. Đăng ký `UsersModule` vào `BE_RendVyn/src/app.module.ts`.

### Bước 3 — Kiểm chứng unit test & integration test

```bash
docker compose up -d postgres_test

cd BE_RendVyn
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e -- users.e2e-spec.ts
cd ..
```

**Phạm vi test bắt buộc (`users.spec.ts` + `test/users.e2e-spec.ts`):**
- `GET / PATCH /api/users/me`: `200`, không lộ `passwordHash`, `400` validate SĐT/tên, `401` chưa đăng nhập, `403` user `LOCKED`.
- Addresses: tạo địa chỉ đầu tiên tự `isDefault: true`, tạo/sửa `isDefault: true` reset địa chỉ cũ, `districtName: null` hợp lệ, `403` sửa/xóa địa chỉ người khác, `404` không tồn tại.
- Wishlist: `201` thêm SP `ACTIVE`, `404` SP không `ACTIVE`, `409` thêm trùng, `GET` trả đúng `minPriceVnd` + `isInStock` + `pagination`, `DELETE` `200` / `404`.
- Admin users: `403` khi `CUSTOMER`/`SELLER` gọi, `GET` lọc theo `search`/`role`/`status`, `PATCH /status`: `400` tự khóa chính mình, `409` trạng thái không đổi, `200` chuyển `LOCKED` thu hồi mọi `RefreshToken` của user đó (thử refresh bằng token cũ bị `401`).
- E2E test đọc `TEST_DATABASE_URL` (`5433`), tự dọn dữ liệu sau khi chạy xong.

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Đủ 11 endpoint khớp contract [users.md](../api-spec/modules/users.md) (URL, method, body, query, response, mã lỗi).
- [ ] `GET /api/users/me` hoạt động khớp với `AuthContext.tsx` phía `FE_RendVyn`.
- [ ] Không bao giờ lộ `passwordHash` hoặc cho phép tự sửa `roles`/`status`.
- [ ] `PATCH /api/admin/users/:id/status` sang `LOCKED` thu hồi `RefreshToken` trong `$transaction` và phát `UserStatusChangedEvent` sẵn sàng cho `T-29`.
- [ ] Có unit test + integration test Jest + Supertest phủ success + `400/401/403/404/409`.
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` đều xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
