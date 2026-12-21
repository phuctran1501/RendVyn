# Task #11 — [FEATURE] Xây dựng module storage (Cloudinary public-images & PrivateFile Signed URL)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#11` |
| **Mã task** | `T-11` |
| **Tiêu đề** | `[FEATURE] Xây dựng module storage (Cloudinary public-images & PrivateFile Signed URL)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Story / BR** | `US-07`, `US-08`, `US-18` / `BR-CATALOG-05`, `BR-DATA-02` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `T-07` (`#7`), `T-33` (`#33`, `ADR-0013`) |
| **Người nhận** | `phuctran1501` |
| **Nhánh đề xuất** | `feature/11-storage-module` |

---

## 1. Mục tiêu & Phạm vi

Task `T-11` xây dựng hoàn chỉnh module `storage` trong `BE_RendVyn/` theo Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`), bám sát contract [infra.md](../api-spec/modules/infra.md) và quyết định [ADR-0013](../dev-logs/adr/0013-3d-model-and-private-storage.md):

- Triển khai **3 endpoint REST** trong [infra.md](../api-spec/modules/infra.md):
  1. `POST /api/storage/public-images` — upload ảnh công khai (`JPEG`/`PNG`/`WebP`, tối đa `5 MB`, `folder`: `products | shops | reviews | avatars`) qua **Cloudinary** (hoặc fallback `STORAGE_DRIVER=local`).
  2. `POST /api/storage/private-files` — upload tệp riêng tư (`JPEG`/`PNG`/`WebP`/`PDF`, tối đa `5 MB`, `resourceType`, optional `resourceId`) vào **Cloudflare R2** `R2_PRIVATE_BUCKET` (hoặc fallback `local`), lưu bản ghi `PrivateFile`, **không** trả URL công khai.
  3. `GET /api/storage/private-files/:id` — kiểm tra quyền ở BE trước khi trả **Presigned URL ngắn hạn** (`expiresInSeconds: 300` mặc định, cấu hình qua `R2_PRESIGNED_URL_TTL_SECONDS`) hoặc stream nhị phân có `Content-Type` khi `STORAGE_DRIVER=local`.
- Thực hiện **kiểm chứng nhanh (Spike/PoC)** theo checklist trong [ADR-0013](../dev-logs/adr/0013-3d-model-and-private-storage.md) cho tài khoản Cloudinary + Cloudflare R2 (`2` bucket `R2_PUBLIC_BUCKET` / `R2_PRIVATE_BUCKET`, CORS, Presigned URL, Lifecycle Rule `24h` cho prefix `scan-images/`).
- Chuẩn bị sẵn port/adapter sạch trong `storage` để các task sau tái sử dụng mà không phải viết lại:
  - Upload mô hình 3D `.glb`/`.gltf` vào `R2_PUBLIC_BUCKET` (`T-15`).
  - Xóa object tạm prefix `scan-images/` cho job `/api/internal/jobs/scan-images-purge` (`T-29`).
- Bảo vệ toàn bộ endpoint bằng `JwtAuthGuard` (đã có từ `T-07`, tự chặn `403 ACCOUNT_LOCKED`).

### Ngoài phạm vi task này

- Chưa xây nghiệp vụ đăng ký/duyệt shop (`T-12`), sản phẩm/kiểm duyệt 3D (`T-14`, `T-15`), trả hàng/tranh chấp (`T-25`, `T-27`) hay cron job `scheduler` (`T-29`).
- Không mở endpoint public tải trực tiếp tệp trong `PrivateFile`.
- Không lưu file tạm của `STORAGE_DRIVER=local` vào Git.

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [STACK.md](../../STACK.md) | Thư viện được phép (`cloudinary`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) |
| [system-architecture.md](../architecture/system-architecture.md) | Phân tầng 4 lớp Clean Architecture + CQRS |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, mã HTTP, `errorCode` |
| [infra.md](../api-spec/modules/infra.md) | Contract 3 endpoint `/api/storage/*` |
| [database-design.md](../database/database-design.md) | Schema bảng `PrivateFile` (`ownerId`, `resourceType`, `resourceId`, `storageKey`, `mimeType`, `sizeBytes`) |
| [business-rules.md](../business/business-rules.md) | `BR-CATALOG-05` (tài liệu riêng tư), `BR-DATA-02` (TTL ảnh quét `24h`) |
| [enum.md](../business/enum.md) | Enum `Role`, `UserStatus` |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Quyền truy cập tài nguyên riêng tư |
| [0013-3d-model-and-private-storage.md](../dev-logs/adr/0013-3d-model-and-private-storage.md) | Kiến trúc Cloudflare R2 2 bucket + fallback `STORAGE_DRIVER=local` + checklist Spike/PoC |
| [deployment.md](../architecture/deployment.md) | Tên các biến môi trường `STORAGE_DRIVER`, `CLOUDINARY_*`, `R2_*` |
| [backend.md](../../.agents/rules/backend.md) | Quy ước code Backend |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-12`, `T-15`, `T-27`, `T-29` |

---

## 3. Kiến trúc 4 lớp & Cấu trúc thư mục

Tuân thủ chiều phụ thuộc `Presentation → Application → Domain ← Infrastructure`:

```text
BE_RendVyn/src/modules/storage/
├── domain/
│   ├── storage.constants.ts                 # Giới hạn 5 MB, MIME cho phép, folder, resourceType, errorCode
│   ├── storage.errors.ts                    # DomainError (400, 403, 404, 413, 502)
│   ├── public-image-storage.interface.ts    # IPublicImageStorage (upload, delete?)
│   ├── private-file-storage.interface.ts    # IPrivateFileStorage (upload, getSignedUrl, getStream, delete)
│   └── private-file.repository.interface.ts # IPrivateFileRepository (create, findById, canAccessResource?)
├── application/
│   ├── commands/
│   │   ├── upload-public-image.command.ts
│   │   └── upload-private-file.command.ts
│   └── queries/
│       └── get-private-file-access.query.ts # Check quyền: ADMIN / ownerId / bên liên quan đơn hàng/tranh chấp
├── infrastructure/
│   ├── file-signature.helper.ts             # Kiểm tra magic bytes (JPEG/PNG/WebP/PDF), không chỉ tin header
│   ├── cloudinary-public-image.storage.ts   # Adapter Cloudinary cho public-images
│   ├── r2-private-file.storage.ts           # Adapter Cloudflare R2 (@aws-sdk/client-s3 + presigner)
│   ├── local-storage.adapter.ts             # Fallback STORAGE_DRIVER=local (chặn path traversal)
│   └── prisma-private-file.repository.ts    # Prisma CRUD bảng PrivateFile
├── presentation/
│   ├── dto/
│   │   ├── upload-public-image.dto.ts
│   │   └── upload-private-file.dto.ts
│   └── storage.controller.ts                # 3 endpoint /api/storage/*
└── storage.module.ts
```

### Khớp chính xác schema `PrivateFile` (`BE_RendVyn/prisma/schema.prisma`)

```prisma
model PrivateFile {
  id           String   @id @default(uuid()) @db.Uuid
  ownerId      String   @db.Uuid
  resourceType String
  resourceId   String   @db.Uuid
  storageKey   String   @unique
  mimeType     String
  sizeBytes    Int
  createdAt    DateTime @default(now()) @db.Timestamptz(3)
}
```

> **Lưu ý quan trọng:**
> - Cột chủ sở hữu là **`ownerId`** (không phải `uploadedById`).
> - Cột **`resourceId`** hiện bắt buộc (`@db.Uuid`, không nullable) trong schema; trong khi [infra.md](../api-spec/modules/infra.md) ghi `optional resourceId`. Hãy kiểm tra và xử lý rõ: nếu client chưa truyền `resourceId` (ví dụ upload giấy tờ trước khi submit form tạo shop), **không** tự bịa dữ liệu bừa bãi — hoặc sinh UUID nháp có kiểm soát / hoặc báo nhóm thống nhất sửa schema nullable (chỉ sửa schema khi Owner duyệt migration).
> - Khi `POST /api/storage/private-files` lưu file lên cloud xong nhưng `prisma.privateFile.create` thất bại, cần xóa object mồ côi trên R2/local (`best-effort cleanup`).

### Chi tiết 3 endpoint & mã lỗi

| Endpoint | Quyền | Response | Lỗi bắt buộc |
| --- | --- | --- | --- |
| `POST /api/storage/public-images` | Đã đăng nhập | `201`: `{ url, publicId, mimeType, sizeBytes }` | `400` (thiếu file / sai định dạng / video), `401`, `403`, `413` (`> 5 MB`), `502` (Cloudinary lỗi) |
| `POST /api/storage/private-files` | Đã đăng nhập | `201`: `{ id, resourceType, mimeType, sizeBytes }` | `400` (sai định dạng / `resourceType` không hợp lệ), `401`, `403`, `413` (`> 5 MB`), `502` (R2 lỗi) |
| `GET /api/storage/private-files/:id` | `ADMIN`, chủ sở hữu `ownerId === currentUser.id`, hoặc bên liên quan (`CUSTOMER`/`SELLER` của đơn/tranh chấp) | `200`: `{ signedUrl, expiresInSeconds: 300 }` (cloud) hoặc stream nhị phân kèm `Content-Type` + `Cache-Control: private, no-store` (local) | `400` (`id` không phải UUID), `401`, `403` (truy cập file người khác), `404` |

### Bảo mật & Pitfalls bắt buộc kiểm soát

1. **Magic bytes + MIME allowlist:** Không tin `file.originalname` hay `file.mimetype` từ client; kiểm tra byte đầu thực tế (`JPEG`: `FF D8 FF`, `PNG`: `89 50 4E 47`, `WebP`: `RIFF....WEBP`, `PDF`: `%PDF-`). Từ chối mọi file thực thi, SVG (XSS), HTML, video.
2. **Giới hạn `5 MB`:** Cấu hình `limits: { fileSize: 5 * 1024 * 1024 }` trong `FileInterceptor` (memoryStorage) và map lỗi `LIMIT_FILE_SIZE` của Multer về `413 PAYLOAD_TOO_LARGE` đúng envelope JSON chuẩn.
3. **Chống path traversal ở `local` driver:** Sinh `storageKey` bằng UUID + đuôi theo MIME đã xác thực (không dùng tên gốc của user); trước khi đọc/ghi/xóa phải `path.resolve()` và kiểm tra `resolvedPath.startsWith(baseDir + path.sep)`.
4. **Không commit thư mục lưu trữ local:** Thêm thư mục lưu file local (ví dụ `BE_RendVyn/uploads/` hoặc `BE_RendVyn/.local-storage/`) vào `.gitignore` và trả `Cache-Control: private, no-store` khi stream `PrivateFile`.
5. **Biến môi trường:** Chỉ bổ sung tên biến mẫu vào `.env.example` (theo [deployment.md](../architecture/deployment.md): `STORAGE_DRIVER`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`, `R2_PUBLIC_URL`, `R2_PRESIGNED_URL_TTL_SECONDS`) — **không** ghi giá trị bí mật thật vào repo hoặc docs.
6. **Cài gói cần xác nhận trước:** `BE_RendVyn/package.json` hiện chưa có `cloudinary`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `@types/multer`.

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Xin phép trước khi cài thêm package, sửa schema/migration hay đổi nhánh. Không tự commit/push.

### Bước 1 — Tạo nhánh & cài gói theo `STACK.md` / `ADR-0013`

```bash
git checkout develop && git pull origin develop
git checkout -b feature/11-storage-module

cd BE_RendVyn
pnpm add cloudinary @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
pnpm add -D @types/multer
cd ..
```

### Bước 2 — Spike/PoC Cloudflare R2 & Cloudinary (theo `ADR-0013`)

- [ ] Kích hoạt Cloudinary (lấy `CLOUD_NAME`, `API_KEY`, `API_SECRET`).
- [ ] Kích hoạt Cloudflare R2 gói free, tạo 2 bucket: `rendvyn-public` (`R2_PUBLIC_BUCKET`) và `rendvyn-private` (`R2_PRIVATE_BUCKET`).
- [ ] Cấu hình CORS trên `rendvyn-public` cho origin `http://localhost:3000` và `https://rend-vyn.vercel.app`; tắt public access hoàn toàn trên `rendvyn-private`.
- [ ] Gắn Object Lifecycle Rule tự xóa object sau `24h` cho prefix `scan-images/` trên `rendvyn-private`.
- [ ] Xác nhận biến môi trường trên máy local (hoặc dùng `STORAGE_DRIVER=local` khi dev offline) và cấu hình lên Render.

### Bước 3 — Triển khai module `storage` (4 lớp Clean Architecture + CQRS)

1. `domain/` (`storage.constants.ts`, `storage.errors.ts`, 3 interfaces).
2. `infrastructure/` (`file-signature.helper.ts`, `local-storage.adapter.ts`, `cloudinary-public-image.storage.ts`, `r2-private-file.storage.ts`, `prisma-private-file.repository.ts`).
3. `application/` (`UploadPublicImageCommand`, `UploadPrivateFileCommand`, `GetPrivateFileAccessQuery`).
4. `presentation/` (DTOs, `StorageController`, map lỗi Multer `LIMIT_FILE_SIZE` → `413`).
5. Đăng ký `StorageModule` vào `AppModule` và cập nhật `.gitignore` cho thư mục lưu file local.

### Bước 4 — Kiểm chứng unit test & integration test (không gọi mạng thật trong CI)

Chạy kiểm tra với `STORAGE_DRIVER=local` và Docker `postgres_test` (`5433`):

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

**Phạm vi test bắt buộc (`storage.spec.ts` + `test/storage.e2e-spec.ts`):**
- `file-signature.helper`: nhận đúng magic bytes `JPEG/PNG/WebP/PDF`, chặn file giả đuôi `.jpg` nhưng nội dung text/HTML/SVG/video.
- `local-storage.adapter`: chặn path traversal (`../../`), không trả URL công khai cho private file.
- `POST /api/storage/public-images`: `201` (ảnh hợp lệ), `400` (sai định dạng / thiếu file / PDF / video), `401` (chưa đăng nhập), `413` (`> 5 MB`).
- `POST /api/storage/private-files`: `201` (PDF/JPEG/PNG/WebP, lưu DB `PrivateFile` có `ownerId`, **không** lộ `url`/`storageKey`), `400`, `401`, `413`.
- `GET /api/storage/private-files/:id`: `200` (chủ sở hữu & `ADMIN`), `403` (user khác không có quyền), `404` (UUID không tồn tại), `401`.
- Nếu `test/storage.e2e-spec.ts` dùng DB: bắt buộc đọc `TEST_DATABASE_URL` (`5433`), fail-fast nếu thiếu (tương tự `test/auth.e2e-spec.ts`), và tự dọn bản ghi + file local tạm sau khi test.

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Hoàn thành kiểm chứng Spike/PoC Cloudinary + Cloudflare R2 (`ADR-0013`) hoặc ghi rõ phương án thay thế nếu không kích hoạt được R2.
- [ ] Đủ 3 endpoint trong [infra.md](../api-spec/modules/infra.md), khớp URL, body, response và mã lỗi.
- [ ] Fallback `STORAGE_DRIVER=local` hoạt động trọn vẹn offline & trong CI (không gọi mạng thật).
- [ ] Kiểm tra magic bytes, chặn SVG/video/path traversal, giới hạn `5 MB` trả `413`, `PrivateFile` không bao giờ có URL công khai.
- [ ] Đã thống nhất rõ cách xử lý `resourceId` giữa [infra.md](../api-spec/modules/infra.md) và schema `PrivateFile` (nếu có đổi schema/migration thì đã xin phép Owner).
- [ ] Cập nhật `.env.example` (chỉ tên biến, không có giá trị thật) và `.gitignore` (thư mục local storage).
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` đều xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
