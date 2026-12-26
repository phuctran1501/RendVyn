# Task #15 — [FEATURE] Xây dựng module catalog phần SELLER & kiểm duyệt SP/3D (biến thể, bounding box, availableStock)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#15` |
| **Mã task** | `T-15` |
| **Tiêu đề** | `[FEATURE] Xây dựng module catalog phần SELLER & kiểm duyệt SP/3D (biến thể, bounding box, availableStock)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Story / BR** | `US-08` / `BR-CATALOG-02`, `BR-CATALOG-06`, `BR-CATALOG-07`, `BR-INV-01` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `T-07` (`#7`), `T-11` (`#11`), `T-14` (`#14`) |
| **Người nhận đề xuất** | `NamIvsb02` |
| **Nhánh đề xuất** | `feature/15-catalog-seller-module` |

---

## 1. Mục tiêu & Phạm vi

Task `T-15` mở rộng trực tiếp module `catalog` đã có trong `BE_RendVyn/src/modules/catalog/` (từ `T-14` — `#14`) để hoàn thiện toàn bộ phần **`SELLER` quản lý sản phẩm/biến thể** và **`ADMIN` kiểm duyệt sản phẩm/3D**, bám sát contract [catalog.md](../api-spec/modules/catalog.md):

- Triển khai đủ **9 endpoint REST** còn lại của `catalog` (không tính `POST /api/products/image-search` thuộc Phase 2/3):
  1. `GET /api/seller/products` — danh sách tất cả sản phẩm thuộc shop của chính `SELLER` (mọi `ProductStatus`, kèm `isInStock`, `totalAvailableStock`, `variantCount`, `minPriceVnd`, `rejectionReason`).
  2. `GET /api/seller/products/:id` — xem đầy đủ sản phẩm (chỉ chủ sở hữu shop) gồm toàn bộ biến thể (`totalStock`, `reservedStock`, `availableStock`, `status`) và `media`.
  3. `POST /api/seller/products` — `SELLER` có shop `APPROVED` tạo sản phẩm mới ở trạng thái `PENDING_REVIEW`, gồm ít nhất 1 biến thể (`widthCm`, `depthCm`, `heightCm`, `priceVnd`, `totalStock`) và `media` (ảnh / `MODEL_3D`).
  4. `PATCH /api/seller/products/:id` — cập nhật thông tin sản phẩm. Nếu thay đổi `media` (ảnh, mô hình 3D) thì chuyển về `PENDING_REVIEW` (`BR-CATALOG-06`); nếu sản phẩm đang `REJECTED` và `SELLER` sửa gửi lại thì chuyển về `PENDING_REVIEW`; nếu chỉ sửa tên/mô tả/`styleTags`/`categoryId`/`brandId` của SP đang `ACTIVE` thì giữ nguyên `ACTIVE`.
  5. `PATCH /api/seller/products/:id/variants/:variantId` — cập nhật 1 biến thể (`priceVnd`, `totalStock`, `status`, `color`, `material`, `widthCm`, `depthCm`, `heightCm`). **Quan trọng:** chỉ sửa `priceVnd`, `totalStock` hoặc `status` **không** làm SP `ACTIVE` chuyển về `PENDING_REVIEW`; chỉ khi sửa kích thước (`widthCm`/`depthCm`/`heightCm`) mới đưa sản phẩm cha về `PENDING_REVIEW` (`BR-CATALOG-06`). Chặn `409` nếu `totalStock < reservedStock`.
  6. `DELETE /api/seller/products/:id` — ẩn (`INACTIVE`, mặc định) hoặc ngừng kinh doanh (`DISCONTINUED` qua query `mode`), giữ nguyên lịch sử đơn cũ. Chặn `409` nếu đã `DISCONTINUED`.
  7. `GET /api/admin/products` — `ADMIN` lấy danh sách SP toàn sàn/chờ duyệt có phân trang, lọc `status`, `shopId`, `search`.
  8. `GET /api/admin/products/:id` — `ADMIN` xem chi tiết đầy đủ SP + biến thể + `media` (ảnh + mô hình 3D) + kích thước khai báo + thông tin `shop` để kiểm duyệt.
  9. `PATCH /api/admin/products/:id/review` — `ADMIN` kiểm duyệt SP từ `PENDING_REVIEW` sang `ACTIVE` hoặc `REJECTED` (bắt buộc `rejectionReason` `10–500` ký tự khi `REJECTED`), phát `ProductApprovalUpdatedEvent` qua `EventBus`.
- Kiểm tra quyền sở hữu shop trực tiếp bằng Prisma (`shop.ownerId === currentUser.id`), **không cần đợi module `shops` (`#12`)**.

### Ngoài phạm vi task này

- Chưa dựng giao diện FE `/seller/products/*`, `/admin/catalog`, `/admin/products` (thuộc `T-17` — `#17`).
- Chưa làm `POST /api/products/image-search` (thuộc Phase 2/3 đi qua `AiModule`).
- Chưa làm thông báo `Notification` trong DB/Socket.IO (thuộc `T-29` — `#29`); chỉ phát domain event qua `EventBus`.
- Không sửa schema Prisma hay chạy migration mới (`Product`, `ProductVariant`, `ProductMedia` đã có đủ từ `T-03`).
- Không phá vỡ các endpoint công khai/danh mục/thương hiệu đã có từ `T-14` (`#14`).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [system-architecture.md](../architecture/system-architecture.md) | Phân tầng 4 lớp Clean Architecture + CQRS |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, phân trang, mã HTTP, `errorCode` |
| [catalog.md](../api-spec/modules/catalog.md) | Contract chi tiết 9 endpoint `/api/seller/products*` và `/api/admin/products*` |
| [database-design.md](../database/database-design.md) | Schema `Product`, `ProductVariant`, `ProductMedia`, `Shop` |
| [business-rules.md](../business/business-rules.md) | `BR-CATALOG-02`, `BR-CATALOG-06`, `BR-CATALOG-07`, `BR-INV-01` |
| [enum.md](../business/enum.md) | `ProductStatus`, `ProductVariantStatus`, `ShopApprovalStatus`, `PRODUCT_APPROVAL_UPDATED` |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Quyền `SELLER`, `ADMIN` |
| [backend.md](../../.agents/rules/backend.md) | Quy ước code Backend |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |

---

## 3. Kiến trúc 4 lớp & Cấu trúc thư mục

Mở rộng trực tiếp trong `BE_RendVyn/src/modules/catalog/` (tái sử dụng `slug.helper.ts`, `uuid-param.pipe.ts`, `transform.helpers.ts`, `catalog.constants.ts`, `catalog.errors.ts` đã có từ `T-14`):

```text
BE_RendVyn/src/modules/catalog/
├── domain/
│   ├── ... (giữ nguyên file từ T-14)
│   └── product-write.repository.interface.ts # IProductWriteRepository (seller CRUD, variant update, admin review)
├── application/
│   ├── commands/
│   │   ├── ... (giữ nguyên file từ T-14)
│   │   ├── create-seller-product.command.ts
│   │   ├── update-seller-product.command.ts
│   │   ├── update-product-variant.command.ts # Chỉ sửa kích thước mới đẩy về PENDING_REVIEW
│   │   ├── deactivate-seller-product.command.ts
│   │   └── review-product.command.ts         # Chỉ từ PENDING_REVIEW -> ACTIVE | REJECTED
│   ├── queries/
│   │   ├── ... (giữ nguyên file từ T-14)
│   │   ├── list-seller-products.query.ts
│   │   ├── get-seller-product.query.ts
│   │   ├── list-admin-products.query.ts
│   │   └── get-admin-product.query.ts
│   └── events/
│       └── product-approval-updated.event.ts # EventBus cho T-29 tạo PRODUCT_APPROVAL_UPDATED
├── infrastructure/
│   ├── ... (giữ nguyên file từ T-14)
│   └── prisma-product-write.repository.ts
├── presentation/
│   ├── dto/
│   │   ├── ... (giữ nguyên file từ T-14)
│   │   ├── seller-product.dto.ts             # Create/Update/List/Delete mode DTOs
│   │   ├── update-product-variant.dto.ts
│   │   └── admin-product.dto.ts              # List query + Review DTO
│   ├── ... (giữ nguyên controller từ T-14)
│   ├── seller-products.controller.ts         # /api/seller/products*
│   └── admin-products.controller.ts          # /api/admin/products*
└── catalog.module.ts                         # Đăng ký thêm handler/controller/repository
```

### Khớp chính xác schema Prisma (`BE_RendVyn/prisma/schema.prisma`)

- `Product`: `id`, `shopId`, `categoryId`, `brandId?`, `name`, `slug` (`@unique`), `description`, `styleTags` (`String[]`), `status` (`ProductStatus`, mặc định `PENDING_REVIEW`), `rejectionReason?`.
- `ProductVariant`: `id`, `productId`, `sku` (`@unique`), `color`, `material`, `widthCm`, `depthCm`, `heightCm`, `priceVnd`, `totalStock`, `reservedStock`, `status` (`ProductVariantStatus`). `availableStock = totalStock - reservedStock`.
- `ProductMedia`: `id`, `productId`, `variantId?`, `mediaType` (`IMAGE` | `MODEL_3D`), `url`, `sortOrder`.

### Chi tiết 9 endpoint & mã lỗi

| Endpoint | Quyền | Response | Lỗi bắt buộc |
| --- | --- | --- | --- |
| `GET /api/seller/products` | `SELLER` | `200`: `{ items, pagination }` | `401`, `403` |
| `GET /api/seller/products/:id` | `SELLER` (chủ shop) | `200`: SP + variants (`totalStock`, `reservedStock`, `availableStock`) + media | `400`, `401`, `403` (shop khác), `404` |
| `POST /api/seller/products` | `SELLER` (shop `APPROVED`) | `201`: SP (`PENDING_REVIEW`) | `400` (thiếu biến thể, giá/kích thước `<= 0`, category/brand không tồn tại), `401`, `403` (shop chưa `APPROVED`/`SUSPENDED`), `409` (trùng SKU) |
| `PATCH /api/seller/products/:id` | `SELLER` (chủ shop, shop `APPROVED`) | `200`: SP sau cập nhật | `400`, `401`, `403` (shop khác hoặc `SUSPENDED`), `404` |
| `PATCH /api/seller/products/:id/variants/:variantId` | `SELLER` (chủ shop, shop `APPROVED`) | `200`: biến thể kèm `availableStock` | `400` (`priceVnd <= 0` hoặc kích thước `<= 0`), `401`, `403`, `404`, `409` (`totalStock < reservedStock`) |
| `DELETE /api/seller/products/:id` | `SELLER` (chủ shop) | `200`: `{ id, status }` | `400`, `401`, `403`, `404`, `409` (đã `DISCONTINUED`) |
| `GET /api/admin/products` | `ADMIN` | `200`: `{ items, pagination }` | `401`, `403` |
| `GET /api/admin/products/:id` | `ADMIN` | `200`: SP + variants + media + shop | `400`, `401`, `403`, `404` |
| `PATCH /api/admin/products/:id/review` | `ADMIN` | `200`: SP sau kiểm duyệt | `400` (thiếu `rejectionReason` `10–500` ký tự khi `REJECTED`), `401`, `403`, `404`, `409` (không ở `PENDING_REVIEW`) |

### Nghiệp vụ & Pitfalls bắt buộc kiểm soát

1. **Quy tắc `BR-CATALOG-06` (chỉ ẩn/tái duyệt khi đổi nội dung ảnh hưởng 3D/hiển thị):**
   - `PATCH /api/seller/products/:id/variants/:variantId`: nếu chỉ cập nhật `priceVnd`, `totalStock`, `status`, `color` hoặc `material` → **giữ nguyên** `Product.status`. Chỉ khi `widthCm`, `depthCm` hoặc `heightCm` thay đổi giá trị thực tế mới đẩy `Product.status` sang `PENDING_REVIEW` (nếu đang `ACTIVE`).
   - `PATCH /api/seller/products/:id`: nếu `media` được truyền và thay đổi so với hiện tại (hoặc SP đang `REJECTED` gửi lại) → chuyển `PENDING_REVIEW` và xóa `rejectionReason`.
2. **Bảo vệ tồn kho `BR-INV-01`:** Trong `prisma.$transaction`, kiểm tra `newTotalStock >= currentVariant.reservedStock`; nếu nhỏ hơn trả `409`. Luôn tính động `availableStock = totalStock - reservedStock`.
3. **Shop `SUSPENDED`:** Cho phép `GET /api/seller/products*` và `DELETE` (ẩn sản phẩm), nhưng chặn `POST`/`PATCH` sản phẩm và biến thể (`403`).
4. **Không xóa cứng sản phẩm:** `DELETE /api/seller/products/:id` chỉ chuyển `INACTIVE` hoặc `DISCONTINUED` để giữ nguyên toàn vẹn lịch sử đơn hàng.
5. **Slug duy nhất khi tạo SP:** Dùng `slug.helper.ts` kèm hậu tố ngẫu nhiên/ngắn nếu trùng slug (vì nhiều shop có thể đặt cùng tên `"Sofa 3 chỗ"`).
6. **File 3D `.glb`/`.gltf`:** Task này nhận `url` string trong `media` (`mediaType: 'MODEL_3D' | 'IMAGE'`); validate URL hợp lệ (`https://` hoặc path local `/local-storage/` khi dev). Nếu cần thêm endpoint upload `.glb`/`.gltf`, phối hợp dùng `PUBLIC_OBJECT_STORAGE` đã chuẩn bị sẵn trong `BE_RendVyn/src/modules/storage/`.

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Không tự commit/push. Không cài package mới nếu chưa xin phép (task này không cần thêm package mới).

### Bước 1 — Tạo nhánh từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b feature/15-catalog-seller-module
```

### Bước 2 — Mở rộng module `catalog` (4 lớp Clean Architecture + CQRS)

1. Thêm `domain/product-write.repository.interface.ts` và mã lỗi mới vào `domain/catalog.errors.ts`.
2. Thêm `infrastructure/prisma-product-write.repository.ts`.
3. Thêm 5 commands, 4 queries và `ProductApprovalUpdatedEvent`.
4. Thêm DTOs, `SellerProductsController` và `AdminProductsController`.
5. Đăng ký vào `BE_RendVyn/src/modules/catalog/catalog.module.ts`.

### Bước 3 — Kiểm chứng unit test & integration test

```bash
docker compose up -d postgres_test

cd BE_RendVyn
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e -- catalog.e2e-spec.ts
cd ..
```

**Phạm vi test bắt buộc (bổ sung vào `catalog.spec.ts` + `test/catalog.e2e-spec.ts`):**
- `POST /api/seller/products`: `201` (`PENDING_REVIEW`, đủ biến thể + media), `400` (thiếu biến thể / giá `<= 0` / kích thước `<= 0`), `403` (shop `PENDING_APPROVAL` hoặc `SUSPENDED`), `409` (trùng SKU).
- `PATCH /api/seller/products/:id/variants/:variantId`:
  - Sửa `priceVnd` / `totalStock` / `status` trên SP `ACTIVE` → **vẫn `ACTIVE`** (khẳng định `BR-CATALOG-06`).
  - Sửa `widthCm` / `depthCm` / `heightCm` trên SP `ACTIVE` → chuyển **`PENDING_REVIEW`**.
  - Sửa `totalStock < reservedStock` → **`409`**.
- `PATCH /api/seller/products/:id`: sửa `media` trên SP `ACTIVE` → `PENDING_REVIEW`; `403` sửa SP shop khác hoặc shop `SUSPENDED`.
- `DELETE /api/seller/products/:id`: `INACTIVE` mặc định, `mode=DISCONTINUED`, `409` khi đã `DISCONTINUED`.
- `PATCH /api/admin/products/:id/review`: `400` thiếu lý do khi `REJECTED`, `409` khi SP không ở `PENDING_REVIEW`, `200` sang `ACTIVE` hoặc `REJECTED`, `403` cho non-`ADMIN`.
- Toàn bộ test public catalog cũ từ `T-14` vẫn xanh.

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Đủ 9 endpoint khớp contract [catalog.md](../api-spec/modules/catalog.md) (URL, method, body, query, response, mã lỗi).
- [ ] Sửa giá/tồn kho/status biến thể **không** đẩy SP `ACTIVE` về `PENDING_REVIEW`; sửa kích thước/`media` **có** đẩy về `PENDING_REVIEW`.
- [ ] Chặn `409` khi `totalStock < reservedStock` và khi `DELETE` SP đã `DISCONTINUED`.
- [ ] Chặn `403` khi `SELLER` thao tác SP shop khác hoặc khi shop chưa `APPROVED` / đang `SUSPENDED`.
- [ ] Phát `ProductApprovalUpdatedEvent` qua `EventBus` sẵn sàng cho `T-29`.
- [ ] Có unit test + integration test Jest + Supertest phủ success + `400/401/403/404/409`.
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` đều xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
