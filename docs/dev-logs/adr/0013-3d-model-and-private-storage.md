---
status: superseded
superseded_by: 0015
date: 2026-12-19
deciders: Nhóm RENDVYN (Owner duyệt)
supersedes:
---

# ADR-0013: Chọn Cloudflare R2 (S3-compatible) với 2 bucket Public/Private cho mô hình 3D, tệp riêng tư và ảnh quét phòng tạm

## Bối cảnh

Theo [STACK.md](../../../STACK.md), Cloudinary chỉ được dùng cho **ảnh công khai Phase 1** (`JPEG/PNG/WebP`, tối đa `5 MB/ảnh`). Dự án cần một kho lưu trữ tách biệt cho:

1. Mô hình 3D sản phẩm (`.glb`/`.gltf`) có thể dung lượng lớn và được tải lặp lại nhiều lần từ trình duyệt.
2. Tệp riêng tư (`PrivateFile`: `SHOP_VERIFICATION`, `RETURN_EVIDENCE`, `DISPUTE_EVIDENCE`, `COD_REFUND_PROOF`) yêu cầu kiểm tra quyền tại Backend trước khi cấp URL tải có thời hạn (`GET /api/storage/private-files/:id`).
3. Ảnh quét phòng tạm (`ScanImage`) bắt buộc tự xóa sau `24h` (`PURGED` theo `BR-DATA-02`, `BR-DATA-03`).

Mục lưu trữ này hiện đang để **Chưa chốt** trong `STACK.md` và cần chốt để mở đường cho `T-11` (`storage`), `T-15` (`catalog`) và cụm `rooms`.

## Các phương án

1. **Cloudflare R2 (S3-compatible API qua `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`) — tách 2 bucket**
   - Ưu: Gói free ~10 GB, **0 phí egress** (rất lợi khi FE tải nhiều file `.glb`/`.gltf` kích thước lớn); hỗ trợ Presigned URL ngắn hạn cho `PrivateFile`; hỗ trợ Object Lifecycle Rule tự xóa object sau `24h` cho prefix `scan-images/` (`BR-DATA-02`); cấu hình CORS chuẩn cho trình duyệt tải `.glb`; dùng SDK S3 chuẩn nên giữ được kỹ năng chuyển đổi giữa các dịch vụ S3-compatible và dễ thay bằng mock/fallback `STORAGE_DRIVER=local` khi dev offline.
   - Nhược: Thường yêu cầu xác thực thẻ thanh toán khi kích hoạt R2 dù sử dụng trong hạn mức miễn phí; cần cấu hình 2 bucket và CORS/policy riêng biệt.
2. **Supabase Storage**
   - Ưu: Gọn nếu dự án chọn Supabase làm PostgreSQL production, không cần thêm nhà cung cấp hạ tầng mới, hỗ trợ Signed URL cho bucket private.
   - Nhược: Hạn mức free nhỏ hơn (~1 GB), tính phí egress khi tải nhiều `.glb`, dự án gói free có thể bị tạm dừng nếu không hoạt động 7 ngày.
3. **AWS S3 / Backblaze B2**
   - Ưu: Chuẩn công nghiệp S3 API đầy đủ nhất, phổ biến trong môi trường doanh nghiệp.
   - Nhược: AWS S3 free tier giới hạn thời gian và có phí egress, rủi ro phát sinh chi phí ngoài ý muốn cho đồ án nếu không theo dõi sát; Backblaze B2 có hạn mức egress miễn phí.

## Quyết định

Đề xuất chọn **Cloudflare R2** truy cập qua chuẩn **S3-compatible API** (`@aws-sdk/client-s3` và `@aws-sdk/s3-request-presigner`), áp dụng kiến trúc **2 bucket tách biệt**:

- **Bucket `public` (`R2_PUBLIC_BUCKET`):** Chỉ lưu mô hình `.glb`/`.gltf` đã được duyệt để tận dụng cache/CDN qua `R2_PUBLIC_URL`, giảm số lần Backend phải ký URL và tăng tốc độ tải phòng 3D.
- **Bucket `private` (`R2_PRIVATE_BUCKET`):** Lưu `PrivateFile` (`SHOP_VERIFICATION`, `RETURN_EVIDENCE`, `DISPUTE_EVIDENCE`, `COD_REFUND_PROOF`) và ảnh quét phòng tạm dưới prefix `scan-images/`.
  - `PrivateFile` chỉ trả Presigned URL ngắn hạn sau khi Backend kiểm tra quyền tại `GET /api/storage/private-files/:id`.
  - Prefix `scan-images/` được gắn **Object Lifecycle Rule** tự động xóa sau `24h` (kết hợp job nội bộ `/api/internal/jobs/scan-images-purge` để đồng bộ trạng thái `PURGED` trong CSDL theo `BR-DATA-02`).
- Giữ nguyên cơ chế fallback **`STORAGE_DRIVER=local`** khi lập trình viên dev offline hoặc chạy kiểm thử tự động (không gọi mạng thật trong CI).
- Cloudinary tiếp tục đảm nhiệm riêng ảnh công khai Phase 1 (`JPEG/PNG/WebP`, `<= 5 MB`).

## Hệ quả

- **Được:** Tối ưu chi phí băng thông (0 phí egress) cho file `.glb`/`.gltf`; cách ly rõ ràng dữ liệu công khai và dữ liệu nhạy cảm; đáp ứng trọn vẹn TTL `24h` của `ScanImage` và quyền truy cập `PrivateFile`; dùng chuẩn S3 SDK giúp dễ đổi sang AWS S3/MinIO về sau nếu cần.
- **Mất hoặc rủi ro:** Cần thẻ thanh toán để kích hoạt Cloudflare R2 gói free; cần cấu hình đúng CORS trên bucket `public` (cho phép origin FE tải `.glb`) và tắt public access hoàn toàn trên bucket `private`; phải quản lý thêm các biến môi trường `R2_*` trên Render (tuyệt đối không commit bí mật).
- **Việc phải làm theo:**
  - Chờ nhóm duyệt và người có thẩm quyền chuyển `status: proposed` → `status: accepted`.
  - Cập nhật [STACK.md](../../../STACK.md): ghi Cloudflare R2 (kèm 2 bucket + fallback `local`) vào dòng `Lưu file`, bổ sung `@aws-sdk/client-s3` và `@aws-sdk/s3-request-presigner` vào mục **Thư viện được phép** của Backend, gỡ mục Chưa chốt #3.
  - Cập nhật [deployment.md](../../architecture/deployment.md): bổ sung tên các biến môi trường `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`, `R2_PUBLIC_URL`, `R2_PRESIGNED_URL_TTL_SECONDS` (chỉ tên biến và nơi lấy, không ghi giá trị thật).
  - Cập nhật [system-architecture.md](../../architecture/system-architecture.md): đồng bộ luồng `storage` (`PrivateFile`, `ScanImage` TTL) và gỡ mục Chưa chốt đã đóng.
  - Chỉ cài SDK vào `BE_RendVyn/` ở task code tương ứng (`T-11`), không cài trong task `[DOCS]` này.

## Điều kiện kiểm chứng (Spike/PoC trước khi tích hợp sâu `T-11` / `T-15`)

Thực hiện kiểm chứng nhanh ở đầu `T-11` trước khi nối toàn bộ luồng upload/tải file:

- [ ] Xác nhận tài khoản của nhóm kích hoạt được Cloudflare R2 gói free (bao gồm bước xác thực thanh toán nếu Cloudflare yêu cầu).
- [ ] Cấu hình thành công 2 bucket (`R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`): bucket `private` chặn truy cập công khai trực tiếp; bucket `public` cấu hình đúng CORS để origin FE tải `.glb` không lỗi CORS.
- [ ] Thử nghiệm `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`: upload 1 file mẫu, sinh Presigned URL từ `R2_PRIVATE_BUCKET`, xác nhận URL tải được khi còn hạn và bị từ chối khi hết hạn TTL.
- [ ] Xác nhận Object Lifecycle Rule đã gắn đúng cho prefix `scan-images/` (`24h`) và tương thích với job `/api/internal/jobs/scan-images-purge` (`BR-DATA-02`).
- [ ] Xác nhận chế độ fallback `STORAGE_DRIVER=local` vẫn hoạt động đầy đủ khi dev offline hoặc chạy test tự động.
- [ ] Nếu nhóm không kích hoạt được Cloudflare R2, tạo ADR mới thay thế (`supersedes: 0013`, cân nhắc Supabase Storage hoặc Backblaze B2).
