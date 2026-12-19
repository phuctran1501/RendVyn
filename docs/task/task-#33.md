# Task #33 — [DOCS] Chốt thư viện 3D FE & kho lưu trữ file .glb/.gltf (viết ADR mới và cập nhật STACK.md)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#33` |
| **Mã task** | `T-33` |
| **Tiêu đề** | `[DOCS] Chốt thư viện 3D FE & kho lưu trữ file .glb/.gltf (viết ADR mới và cập nhật STACK.md)` |
| **Ưu tiên** | `P1` *(0 dependency — có thể giao thành viên thứ 3 làm ngay để mở đường cho `T-11`, `T-15` và cụm `P1`)* |
| **Vùng** | `docs` |
| **Story / BR** | `US-04`, `US-20` / `BR-SPATIAL-01` |
| **Phụ thuộc** | Không có |
| **Nhánh đề xuất** | `docs/33-adr-3d-library-and-storage` |

---

## 1. Mục tiêu & Phạm vi

Task `T-33` đóng 2 mục **"Chưa chốt"** quan trọng trong [STACK.md](../../STACK.md) bằng cách nghiên cứu, so sánh phương án, viết ADR chuẩn và đồng bộ tài liệu kiến trúc trước khi cài gói hay code:

- **Quyết định 1 (ADR `0012-frontend-3d-library.md`):** Chốt thư viện 3D cho Frontend (`FE_RendVyn/`, Next.js App Router) để dựng phòng 3D (`Manual Room Builder`), hiển thị sản phẩm `.glb`/`.gltf`, xoay/kéo/đặt đồ `OWNED`/`TO_BUY` và kiểm tra va chạm (`BR-SPATIAL-01`).
- **Quyết định 2 (ADR `0013-3d-model-and-private-storage.md`):** Chốt kho lưu trữ cho file mô hình 3D `.glb`/`.gltf`, tệp riêng tư (`PrivateFile`: `SHOP_VERIFICATION`, `RETURN_EVIDENCE`, `DISPUTE_EVIDENCE`, `COD_REFUND_PROOF`) và ảnh quét phòng tạm có hạn tự xóa TTL `24h` (`ScanImage`, `BR-DATA-02`, `BR-DATA-03`).
- Sau khi nhóm thống nhất và người duyệt đồng ý chuyển ADR từ `proposed` sang `accepted`: cập nhật [STACK.md](../../STACK.md), [deployment.md](../architecture/deployment.md) và [system-architecture.md](../architecture/system-architecture.md).

**Ngoài phạm vi task này:** Không cài thêm package 3D hoặc SDK lưu trữ vào `FE_RendVyn/` hay `BE_RendVyn/` trong task `[DOCS]` này (việc cài gói và code thuộc `T-11`, `T-15` và `T-34`–`T-40`).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh Spatial Commerce, kịch bản demo phòng ngủ 15 triệu đồng |
| [STACK.md](../../STACK.md) | Đọc mục **Chưa chốt (#2, #3)**, cập nhật bảng Lựa chọn & Thư viện được phép sau khi duyệt |
| [adr-template.md](../dev-logs/adr/adr-template.md) | Mẫu chuẩn để viết ADR `0012` và `0013` |
| [decision-checklist.md](../techs/decision-checklist.md) | Khung đánh giá lựa chọn công nghệ |
| [system-architecture.md](../architecture/system-architecture.md) | Luồng `storage` (`PrivateFile`), `rooms`, và mục Chưa chốt cần đồng bộ |
| [deployment.md](../architecture/deployment.md) | Danh sách biến môi trường (cập nhật tên biến cho kho lưu trữ mới, không ghi bí mật) |
| [business-rules.md](../business/business-rules.md) | Quy tắc `BR-CATALOG-07`, `BR-DATA-02`, `BR-DATA-03`, `BR-SPATIAL-01`..`06` |
| [user-stories.md](../requirements/user-stories.md) | Ngữ cảnh `US-04`, `US-08`, `US-20` |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành trước khi mở PR |
| [backlog.md](backlog.md) | Liên hệ với `T-11` (`storage`), `T-15` (`catalog`), `T-34`–`T-40` (`rooms`) |

---

## 3. Tiêu chí đánh giá bắt buộc cho 2 quyết định

### 3.1. Quyết định 1 — Thư viện 3D Frontend (`0012-frontend-3d-library.md`)

Cân nhắc tối thiểu 3 phương án và chấm theo ngữ cảnh nhóm 3 thành viên Fullstack làm `P1` trong 1 tháng:

| Phương án | Điểm cần kiểm tra bắt buộc |
| --- | --- |
| **`Three.js` + `@react-three/fiber` (R3F) + `@react-three/drei`** | Kiểm tra phiên bản R3F tương thích với bản `react` đã cài trong `FE_RendVyn/` (`T-04`), bọc `'use client'` + `next/dynamic(..., { ssr: false })` trong Next.js App Router |
| **`Three.js` thuần** (`canvas` + `useEffect` / `useRef`) | Không phụ thuộc vòng đời React Reconciler, dễ kiểm soát cleanup WebGL context, nhưng tự quản lý sự kiện kéo/xoay/gizmo nhiều hơn |
| **`Babylon.js`** | Engine đầy đủ sẵn có (inspector, collision built-in), nhưng kích thước bundle nặng hơn và cộng đồng ví dụ Next.js/React ít hơn Three.js |

**Tiêu chí chốt bắt buộc:** tải ổn định file `.glb`/`.gltf`, hỗ trợ đo khối bao (`Box3` / bounding box khớp `BR-CATALOG-07`), kéo thả/xoay đồ trên mặt sàn và kiểm tra va chạm với tường/`OWNED`, chạy mượt trên mobile `375px`, kích thước bundle và tốc độ làm quen của nhóm.

### 3.2. Quyết định 2 — Kho lưu trữ `.glb`/`.gltf`, `PrivateFile` & `ScanImage` TTL (`0013-3d-model-and-private-storage.md`)

Cân nhắc tối thiểu 3 phương án cho file phi ảnh công khai (Cloudinary chỉ dùng cho ảnh công khai Phase 1):

| Phương án | Điểm cần kiểm tra bắt buộc |
| --- | --- |
| **Cloudflare R2** *(S3-compatible API qua `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`)* | Gói free ~10 GB, **0 phí egress** khi FE tải nhiều file `.glb`/`.gltf`, hỗ trợ Presigned URL ngắn hạn cho `PrivateFile`, hỗ trợ Object Lifecycle Rule tự xóa sau `24h` cho `ScanImage` (`BR-DATA-02`), cấu hình CORS cho trình duyệt tải `.glb` |
| **Supabase Storage** | Gọn nếu đã dùng Supabase làm PostgreSQL production, hỗ trợ Signed URL cho bucket private, nhưng hạn mức free nhỏ hơn (~1 GB) và tính phí egress khi file `.glb` lớn |
| **AWS S3 / Backblaze B2** | Chuẩn công nghiệp S3 API đầy đủ nhất, nhưng AWS S3 free tier giới hạn thời gian/egress và yêu cầu thẻ thanh toán cẩn thận tránh phát sinh phí |

**Tiêu chí chốt bắt buộc:** hỗ trợ Signed URL ngắn hạn sau kiểm tra quyền ở BE (`GET /api/storage/private-files/:id`), hỗ trợ xóa cứng hoặc Lifecycle TTL `24h` (`PURGED`), tương thích fallback `STORAGE_DRIVER=local` khi dev offline, và không phát sinh chi phí ngoài ý muốn cho đồ án.

---

## 4. Các bước thực hiện chi tiết (Git Bash)

### Bước 1: Tạo nhánh làm việc từ `main`

```bash
git checkout main
git pull origin main
git checkout -b docs/33-adr-3d-library-and-storage
```

*(Lưu ý: Nếu PR `#3` hoặc `#4` vừa merge vào `main`, nhớ `git pull origin main` / rebase trước khi sửa `STACK.md` để tránh conflict.)*

### Bước 2: Viết bản nháp 2 ADR (`status: proposed`)

Sao chép [adr-template.md](../dev-logs/adr/adr-template.md) thành 2 file mới (tăng tiếp từ `0011`):

1. `docs/dev-logs/adr/0012-frontend-3d-library.md`
2. `docs/dev-logs/adr/0013-3d-model-and-private-storage.md`

*(Có thể dùng skill `/adr` để hỗ trợ soạn đúng cấu trúc.)*

- Mỗi ADR ghi rõ: **Bối cảnh**, **Các phương án** (mỗi phương án nêu ưu/nhược gắn với tiêu chí ở Mục 3), **Quyết định đề xuất**, **Hệ quả** (được, rủi ro, danh sách file & package cần cập nhật về sau).
- Để `status: proposed` cho tới khi nhóm thống nhất.

### Bước 3: Thống nhất trong nhóm và chuyển `status: accepted`

- Gửi 2 ADR (hoặc mở Draft PR) để 2 thành viên còn lại và trưởng nhóm xem xét.
- Chỉ khi người duyệt đồng ý phương án cuối cùng mới đổi `status: proposed` → `status: accepted`, điền `date` và `deciders`.

### Bước 4: Cập nhật tài liệu kiến trúc liên quan

1. **`STACK.md`:**
   - Mục **Lựa chọn:** điền thư viện 3D đã chốt vào dòng `Frontend` và kho lưu trữ đã chốt vào dòng `Lưu file`.
   - Mục **Thư viện được phép:** bổ sung tên package FE (ví dụ `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` hoặc `babylonjs`) và BE (ví dụ `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` hoặc `@supabase/supabase-js`).
   - Mục **Chưa chốt:** xóa/cập nhật mục #2 (Thư viện 3D FE) và mục #3 (Lưu trữ file 3D & ảnh quét phòng tạm TTL).
2. **`docs/architecture/deployment.md`:**
   - Bổ sung tên biến môi trường cần thiết cho kho lưu trữ mới vào bảng biến BE (`BE_RendVyn/.env`), chỉ ghi tên biến và nơi lấy, không ghi giá trị thật.
3. **`docs/architecture/system-architecture.md`:**
   - Cập nhật sơ đồ/mục 7 nếu cần và gỡ nội dung đã chốt khỏi mục **Chưa chốt** ở cuối file.

### Bước 5: Kiểm tra mức repo trước khi mở PR

```bash
node scripts/sync-agents.mjs --check
node scripts/design/contrast.mjs --if-approved
gitleaks detect --config .gitleaks.toml --no-git
git status --short
```

Cuối cùng chạy `/done-check` trước khi tạo PR.

---

## 5. Lưu ý tránh xung đột & sai phạm

- **Không tự chuyển `status: accepted`:** Theo quy ước `AGENTS.md`, chỉ người duyệt được chốt `accepted`.
- **Không cài package vào code trong task `[DOCS]`:** Không chạy `pnpm add` hay sửa `package.json` của `BE_RendVyn/` / `FE_RendVyn/` ở task `#33`.
- **Không ghi bí mật thật:** Tuyệt đối không chép key Cloudflare R2 / Supabase / AWS vào ADR, `STACK.md` hay `deployment.md`.

---

## 6. Tiêu chí hoàn thành (Checklist)

- [ ] Có 2 ADR `0012-frontend-3d-library.md` và `0013-3d-model-and-private-storage.md` trong `docs/dev-logs/adr/`, đúng mẫu `adr-template.md`, đủ phân tích ưu/nhược theo tiêu chí Mục 3.
- [ ] Đã được nhóm/người duyệt thống nhất phương án và chuyển `status: accepted`.
- [ ] Đã cập nhật đồng bộ [STACK.md](../../STACK.md), [deployment.md](../architecture/deployment.md) và [system-architecture.md](../architecture/system-architecture.md).
- [ ] `node scripts/sync-agents.mjs --check` khớp và `gitleaks` báo `no leaks found`.
- [ ] Chạy `/done-check` đạt [definition-of-done.md](../standards/definition-of-done.md) và có ít nhất 1 thành viên khác duyệt PR trước khi merge vào `main`.
