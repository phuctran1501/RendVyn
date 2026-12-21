# Task #14 — [FEATURE] Xây dựng module catalog phần công khai & ADMIN (danh mục, thương hiệu, FTS/pg_trgm, so sánh)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#14` |
| **Mã task** | `T-14` |
| **Tiêu đề** | `[FEATURE] Xây dựng module catalog phần công khai & ADMIN (danh mục, thương hiệu, FTS/pg_trgm, so sánh)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Story / BR** | `US-08`, `US-09` / `BR-CATALOG-01`, `BR-CATALOG-03`, `BR-CATALOG-07` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `T-07` (`#7`) |
| **Người nhận** | `NamIvsb02` |
| **Nhánh đề xuất** | `feature/14-public-admin-catalog` |

---

## 1. Mục tiêu & Phạm vi

Task `T-14` xây dựng module `catalog` (phần **công khai** và quản trị **danh mục / thương hiệu** cho `ADMIN`) trong `BE_RendVyn/` theo Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`), bám sát [catalog.md](../api-spec/modules/catalog.md) và khớp trực tiếp với client FE đã dựng ở `T-16` (`FE_RendVyn/src/api/catalogApi.ts`).

Triển khai đủ **11 endpoint REST**:

1. **Danh mục (Categories):**
   - `GET /api/categories` *(công khai; `?includeInactive=true` chỉ có hiệu lực với `ADMIN`)*
   - `POST /api/admin/categories` *(`ADMIN`)*
   - `PATCH /api/admin/categories/:id` *(`ADMIN`)*
   - `DELETE /api/admin/categories/:id` *(`ADMIN`, trả `409 CATEGORY_IN_USE` nếu đang có SP hoặc danh mục con)*
2. **Thương hiệu (Brands):**
   - `GET /api/brands` *(công khai)*
   - `POST /api/admin/brands` *(`ADMIN`)*
   - `PATCH /api/admin/brands/:id` *(`ADMIN`)*
   - `DELETE /api/admin/brands/:id` *(`ADMIN`, trả `409` nếu đang có SP gắn thương hiệu)*
3. **Sản phẩm công khai (Products):**
   - `GET /api/products` *(công khai; PostgreSQL FTS + `pg_trgm`, lọc đa tiêu chí, sắp xếp, phân trang, chỉ SP `ACTIVE` của shop `APPROVED`, `isInStock` suy ra động theo `BR-CATALOG-07`)*
   - `GET /api/products/compare?ids=...` *(công khai; `2`–`4` UUID)*
   - `GET /api/products/:slug` *(công khai; `404` nếu không tồn tại, chưa `ACTIVE` hoặc shop `SUSPENDED`)*

### Ngoài phạm vi task này

- Chưa làm `POST /api/products/image-search` (`P2` — đi qua `AiModule`).
- Chưa làm toàn bộ cụm `/api/seller/products*` và kiểm duyệt `/api/admin/products*` (`T-15`).
- Chưa dựng `GET /api/sample-rooms` (`T-36`).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [STACK.md](../../STACK.md) | PostgreSQL FTS / `pg_trgm`, Prisma, NestJS CQRS |
| [system-architecture.md](../architecture/system-architecture.md) | Quy tắc phụ thuộc 4 lớp Clean Architecture + CQRS |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, phân trang `items` + `pagination`, `errorCode` |
| [catalog.md](../api-spec/modules/catalog.md) | Contract chi tiết 11 endpoint, query filters, response JSON và mã lỗi |
| [database-design.md](../database/database-design.md) | Schema bảng `Category`, `Brand`, `Product`, `ProductVariant`, `ProductMedia`, `Shop`, `Review` |
| [business-rules.md](../business/business-rules.md) | `BR-CATALOG-01`, `BR-CATALOG-03`, `BR-CATALOG-07`, `BR-INV-01` |
| [enum.md](../business/enum.md) | `ProductStatus`, `ProductVariantStatus`, `ShopStatus`, `ReviewStatus`, `Role` |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Quyền `GUEST` vs `ADMIN` |
| [backend.md](../../.agents/rules/backend.md) | Quy ước code Backend |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-15`, `T-16`, `T-18` |

---

## 3. Kiến trúc 4 lớp & Cấu trúc thư mục

Tuân thủ chiều phụ thuộc `Presentation → Application → Domain ← Infrastructure`:

```text
BE_RendVyn/src/modules/catalog/
├── domain/
│   ├── catalog.constants.ts            # Giới hạn phân trang, sort enum, errorCode (CATEGORY_IN_USE, ...)
│   ├── catalog.errors.ts               # DomainError (400, 404, 409)
│   ├── slug.helper.ts                  # Sinh slug tiếng Việt không dấu (chuẩn hóa đ/Đ, lowercase, -)
│   ├── category.repository.interface.ts
│   ├── brand.repository.interface.ts
│   └── product-read.repository.interface.ts
├── application/
│   ├── commands/
│   │   ├── create-category.command.ts
│   │   ├── update-category.command.ts
│   │   ├── delete-category.command.ts
│   │   ├── create-brand.command.ts
│   │   ├── update-brand.command.ts
│   │   └── delete-brand.command.ts
│   └── queries/
│       ├── list-categories.query.ts
│       ├── list-brands.query.ts
│       ├── search-products.query.ts
│       ├── compare-products.query.ts
│       └── get-product-by-slug.query.ts
├── infrastructure/
│   ├── prisma-category.repository.ts
│   ├── prisma-brand.repository.ts
│   └── prisma-product-read.repository.ts  # Prisma + parameterized SQL ($queryRaw) cho FTS/pg_trgm
├── presentation/
│   ├── dto/
│   │   ├── category.dto.ts
│   │   ├── brand.dto.ts
│   │   ├── list-products.query.dto.ts
│   │   └── compare-products.query.dto.ts
│   ├── categories.controller.ts           # GET /api/categories (optional JWT để biết ADMIN)
│   ├── brands.controller.ts               # GET /api/brands
│   ├── products.controller.ts             # GET /api/products, /compare, /:slug
│   └── admin-catalog.controller.ts        # /api/admin/categories*, /api/admin/brands* (JwtAuthGuard + RolesGuard)
└── catalog.module.ts
```

### Khớp 100% với `FE_RendVyn/src/api/catalogApi.ts` (đã dựng ở `#16`)

Kiểm tra response trả về khớp đúng tên trường mà FE đã định nghĩa:
- **`GET /api/categories`:** `{ items: [{ id, parentId, name, slug, isActive }] }`
- **`GET /api/brands`:** mảng `[{ id, name, slug, logoUrl }]`
- **`GET /api/products`:**
  - Query: `page` (`1`), `limit` (`12`, max `100`), `q`, `categoryId`, `brandId`, `shopSlug`, `minPriceVnd`, `maxPriceVnd`, `maxWidthCm`, `maxDepthCm`, `maxHeightCm`, `styleTag`, `sort` (`newest | price_asc | price_desc | popular`).
  - `data`: `{ items: [{ id, name, slug, thumbnailUrl, minPriceVnd, maxPriceVnd, dimensionsCm: { widthCm, depthCm, heightCm } | null, isInStock, averageRating, reviewCount, shop: { id, name, slug } }], pagination: { page, limit, total, totalPages } }`
- **`GET /api/products/compare?ids=...`:** mảng gồm `id`, `name`, `slug`, `thumbnailUrl`, `averageRating`, `shop`, `variants: [{ color, material, widthCm, depthCm, heightCm, priceVnd, availableStock }]`.
- **`GET /api/products/:slug`:** `{ id, name, slug, description, styleTags, category, brand, shop, media: [{ id, mediaType, url, sortOrder, variantId }], variants: [{ id, sku, color, material, widthCm, depthCm, heightCm, priceVnd, availableStock, status }], averageRating, reviewCount }`.

### Pitfalls & Lưu ý kỹ thuật quan trọng

1. **Thứ tự route trong `ProductsController`:** Bắt buộc đặt `@Get('compare')` **trước** `@Get(':slug')`, nếu không NestJS sẽ hiểu `/api/products/compare` là slug `'compare'` và trả `404`.
2. **`GET /api/categories?includeInactive=true`:** Đây là endpoint công khai (`GUEST`+). Cần kiểm tra JWT tùy chọn (optional auth guard hoặc parse header `Authorization` an toàn — **không** trả `401` nếu khách không gửi token): chỉ trả danh mục `isActive = false` khi người gọi có role `ADMIN` hợp lệ và tài khoản `ACTIVE`.
3. **Migration `pg_trgm` & FTS index chưa có sẵn:** Migration hiện tại (`BE_RendVyn/prisma/migrations/20261218123311_init_schema/migration.sql`) **chưa** bật `CREATE EXTENSION IF NOT EXISTS pg_trgm` hay tạo GIN/FTS index trên `Product`.
   - **Bắt buộc xin phép Owner** trước khi tạo migration bổ sung mới (`CREATE EXTENSION IF NOT EXISTS pg_trgm;`, GIN index trên `to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(description, ''))` và `gin_trgm_ops` trên `name`).
   - **Không** sửa migration cũ, **không** reset DB. Lưu ý kiểm tra môi trường Supabase và Docker `postgres_test` (`5433`) đều chạy được migration mới.
4. **Chống SQL Injection khi tìm kiếm FTS/`pg_trgm`:** Chỉ dùng `Prisma.sql` / tagged template `$queryRaw` có bind tham số; **không bao giờ** dùng `$queryRawUnsafe` ghép chuỗi từ `q` hay `sort`.
5. **Logic nghiệp vụ bắt buộc (`BR-CATALOG-01`, `BR-CATALOG-03`, `BR-CATALOG-07`):**
   - `Product` công khai chỉ trả khi `product.status === ACTIVE` **và** `shop.status === APPROVED`.
   - `availableStock = totalStock - reservedStock` (tính từ biến thể `ACTIVE`); `isInStock = true` khi tồn tại ít nhất 1 biến thể `ACTIVE` có `availableStock > 0`.
   - Kiểm tra `minPriceVnd > maxPriceVnd` → trả `400`.
   - `compare?ids=...`: tách dấu phẩy, loại khoảng trắng, validate mọi phần tử là UUID; `< 2` hoặc `> 4` UUID hợp lệ → trả `400`.
   - Chống N+1 query khi tính `minPriceVnd`, `maxPriceVnd`, `isInStock`, `thumbnailUrl`, `averageRating`, `reviewCount` trên danh sách `GET /api/products`.
   - `PATCH /api/admin/categories/:id`: chặn gán `parentId` bằng chính `id` của nó (hoặc tạo vòng lặp cha–con) → trả `400`.
   - `DELETE /api/admin/categories/:id` trả `409 CATEGORY_IN_USE` khi có danh mục con hoặc sản phẩm; `DELETE /api/admin/brands/:id` trả `409` khi có sản phẩm gắn thương hiệu.

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Xin phép Owner trước khi tạo/chạy migration `pg_trgm` + GIN index. Không tự commit/push.

### Bước 1 — Tạo nhánh từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b feature/14-public-admin-catalog
```

### Bước 2 — (Sau khi Owner duyệt) Tạo migration bổ sung cho `pg_trgm` & FTS index

Tạo file migration mới (ví dụ `prisma migrate dev --create-only --name add_product_fts_pg_trgm`) chứa `CREATE EXTENSION IF NOT EXISTS pg_trgm;` và GIN index cho tìm kiếm tiếng Việt không dấu/gần đúng trên `Product`. Deploy lên local dev DB và `postgres_test` (`5433`).

### Bước 3 — Triển khai module `catalog` (4 lớp Clean Architecture + CQRS)

1. `domain/` (constants, errors, `slug.helper.ts`, 3 repository interfaces).
2. `infrastructure/` (3 Prisma repositories, dùng parameterized `$queryRaw` cho FTS/`pg_trgm`).
3. `application/` (6 commands quản trị category/brand + 5 queries công khai).
4. `presentation/` (DTOs với `class-validator`/`class-transformer`, 4 controllers, nhớ thứ tự `@Get('compare')` trước `@Get(':slug')`).
5. Đăng ký `CatalogModule` vào `AppModule`.

### Bước 4 — Kiểm chứng unit test & integration test

Đảm bảo Docker `postgres_test` (`5433`) đã chạy và đã migrate mới nhất:

```bash
docker compose up -d postgres_test

cd BE_RendVyn
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e
cd ..
```

**Phạm vi test bắt buộc (`catalog.spec.ts` + `test/catalog.e2e-spec.ts`):**
- `slug.helper`: chuẩn hóa tiếng Việt (`đ/Đ`, dấu thanh, khoảng trắng, ký tự đặc biệt).
- `categories`: `GET /api/categories` ẩn `isActive=false` với `GUEST`/`CUSTOMER`, hiện khi `ADMIN` truyền `includeInactive=true`; `POST/PATCH/DELETE /api/admin/categories` trả `201/200`, `401` (chưa login), `403` (`CUSTOMER`), `404` (`parentId` không tồn tại), `409` (trùng `slug`, `CATEGORY_IN_USE`).
- `brands`: `GET /api/brands` công khai; CRUD `ADMIN` đủ `201/200/401/403/404/409` (trùng slug / đang có SP tham chiếu).
- `GET /api/products`: lọc `q` (khớp FTS + `pg_trgm` gõ gần đúng), `categoryId`, `brandId`, `shopSlug`, `minPriceVnd`/`maxPriceVnd`, `maxWidthCm`/`maxDepthCm`/`maxHeightCm`, `styleTag`, `sort`, phân trang; ẩn SP chưa `ACTIVE` hoặc shop `SUSPENDED`/`PENDING`; `isInStock` đúng theo `totalStock - reservedStock`; `400` khi `minPriceVnd > maxPriceVnd`.
- `GET /api/products/compare`: `200` với `2–4` UUID `ACTIVE`, `400` khi `< 2`, `> 4` hoặc sai định dạng UUID.
- `GET /api/products/:slug`: `200` kèm `media` + `variants` (`availableStock`), `404` cho SP ẩn / shop `SUSPENDED` / slug không tồn tại.
- Test DB phải đọc strictly `TEST_DATABASE_URL` (`5433`), fail-fast nếu thiếu và tự dọn dữ liệu test sau khi chạy.

*(Khuyến khích kiểm tra ghép trực tiếp với `FE_RendVyn` `/` và `/products` từ `#16` để xác nhận không lệch format JSON.)*

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Đủ 11 endpoint trong [catalog.md](../api-spec/modules/catalog.md), khớp 100% URL, query, response và `errorCode`.
- [ ] Response khớp chính xác type trong `FE_RendVyn/src/api/catalogApi.ts` (`#16`).
- [ ] Migration `pg_trgm` + GIN/FTS index đã được Owner duyệt và chạy sạch trên local dev & test DB `5433`.
- [ ] Đã đặt `@Get('compare')` trước `@Get(':slug')`; không dùng `$queryRawUnsafe`.
- [ ] `GET /api/categories?includeInactive=true` chỉ có hiệu lực với `ADMIN` (`ACTIVE`); không trả `401` cho khách.
- [ ] Không lộ sản phẩm chưa `ACTIVE` hoặc thuộc shop không `APPROVED`; `isInStock` và `availableStock` tính động đúng `BR-CATALOG-07`.
- [ ] Integration test Jest + Supertest phủ đầy đủ `200/201`, `400`, `401`, `403`, `404`, `409` trên DB test `5433`.
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` đều xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
