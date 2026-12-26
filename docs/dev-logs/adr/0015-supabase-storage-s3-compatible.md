---
status: accepted
date: 2026-12-24
deciders: Nhóm RENDVYN (Owner duyệt)
supersedes: 0013
---

# ADR-0015: Chuyển kho lưu trữ S3-compatible sang Supabase Storage (2 bucket Public/Private)

## Bối cảnh

Khi kiểm chứng Spike/PoC ở đầu `T-11` theo [ADR-0013](0013-3d-model-and-private-storage.md), Cloudflare R2 yêu cầu thêm phương thức thanh toán dù sử dụng gói miễn phí. Hiện tại dự án đã chạy PostgreSQL trên project Supabase `RendVyn`, nên cần một phương án lưu trữ miễn phí **không cần thẻ thanh toán**, vẫn giữ kiến trúc **2 bucket tách biệt** và chuẩn **S3-compatible API** để tái sử dụng `@aws-sdk/client-s3` và `@aws-sdk/s3-request-presigner`.

## Các phương án

1. **Supabase Storage (S3-compatible API, bật `forcePathStyle: true`) — 2 bucket**
   - Ưu: Không cần thẻ thanh toán; dùng chung project Supabase `RendVyn` đã có (gọn vận hành, 1 dashboard); hỗ trợ S3 Access Keys chuẩn, 2 bucket `public`/`private`, Presigned URL ngắn hạn cho `PrivateFile`; dễ chuyển sang Backblaze B2 / Cloudflare R2 / MinIO sau này chỉ bằng cách đổi biến môi trường `S3_*`.
   - Nhược: Gói free giới hạn `1 GB` lưu trữ và `5 GB` egress/tháng; không có Object Lifecycle Rule tự xóa prefix trên dashboard gói free nên dựa vào cron job `/api/internal/jobs/scan-images-purge` (`T-29`) để xóa ảnh quét tạm.
2. **Backblaze B2 (S3-compatible)**
   - Ưu: Gói free `10 GB` không cần thẻ, hỗ trợ Lifecycle Rule.
   - Nhược: Phải tạo và quản lý thêm một tài khoản/dịch vụ ngoài; cần cấu hình CORS thủ công cho bucket `.glb`.
3. **Cloudflare R2 ([ADR-0013](0013-3d-model-and-private-storage.md))**
   - Bị loại ở thời điểm hiện tại do yêu cầu thêm thẻ thanh toán để kích hoạt.

## Quyết định

Chuyển kho lưu trữ S3-compatible sang **Supabase Storage** (thay thế [ADR-0013](0013-3d-model-and-private-storage.md)), truy cập qua `@aws-sdk/client-s3` và `@aws-sdk/s3-request-presigner` với `forcePathStyle: true`, giữ kiến trúc **2 bucket tách biệt**:

- **Bucket `public` (`S3_PUBLIC_BUCKET`, mặc định `rendvyn-public`):** Chỉ lưu mô hình `.glb`/`.gltf` đã được duyệt (`T-15`), truy cập trực tiếp qua `S3_PUBLIC_URL`.
- **Bucket `private` (`S3_PRIVATE_BUCKET`, mặc định `rendvyn-private`):** Lưu `PrivateFile` (`SHOP_VERIFICATION`, `RETURN_EVIDENCE`, `DISPUTE_EVIDENCE`, `COD_REFUND_PROOF`) và ảnh quét phòng tạm dưới prefix `scan-images/`.
  - `PrivateFile` chỉ trả Presigned URL ngắn hạn sau khi Backend kiểm tra quyền tại `GET /api/storage/private-files/:id`.
  - Prefix `scan-images/` được dọn sau `24h` qua job nội bộ `/api/internal/jobs/scan-images-purge` (`T-29`, gọi `deleteByPrefix`) để đồng bộ trạng thái `PURGED` trong CSDL theo `BR-DATA-02`.

Chuẩn hóa tên biến môi trường về nhóm trung lập **`S3_*`**:

- `S3_ENDPOINT`
- `S3_REGION` (mặc định `ap-southeast-1`)
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `S3_PUBLIC_BUCKET` (`rendvyn-public`)
- `S3_PRIVATE_BUCKET` (`rendvyn-private`)
- `S3_PUBLIC_URL`
- `S3_FORCE_PATH_STYLE` (`true`)
- `S3_PRESIGNED_URL_TTL_SECONDS` (`300`)

Giữ nguyên **Cloudinary** cho ảnh công khai Phase 1 (`JPEG/PNG/WebP`, `<= 5 MB`) và giữ nguyên fallback **`STORAGE_DRIVER=local`** khi dev offline hoặc chạy kiểm thử tự động (CI không gọi mạng thật).

## Hệ quả

- **Được:** Triển khai ngay không cần thẻ thanh toán; giảm số nhà cung cấp hạ tầng; code adapter tổng quát theo chuẩn S3 giúp đổi sang R2/Backblaze B2/MinIO bất kỳ lúc nào mà không sửa code nghiệp vụ.
- **Mất hoặc rủi ro:** Hạn mức gói free Supabase (`1 GB` lưu trữ, `5 GB` egress/tháng) nhỏ hơn R2; phải kiểm soát dung lượng file `.glb` demo và đảm bảo cron job `scan-images-purge` chạy định kỳ để không tích tụ ảnh tạm.
- **Việc phải làm theo:**
  - Đánh dấu [ADR-0013](0013-3d-model-and-private-storage.md) là `superseded` (`superseded_by: 0015`).
  - Cập nhật [STACK.md](../../../STACK.md), [deployment.md](../../architecture/deployment.md), [system-architecture.md](../../architecture/system-architecture.md).
  - Chuẩn hóa `BE_RendVyn/src/modules/storage/` và `BE_RendVyn/.env.example` sang `S3PrivateFileStorage` và biến `S3_*`.
