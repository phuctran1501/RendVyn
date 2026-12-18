---
status: approved
updated: 2026-12-18
---

# Đặc tả API chi tiết: Module phụ trợ & hạ tầng (`notifications`, `realtime`, `storage`, `scheduler`, `mail`, `ai`)

Tham chiếu [api-conventions.md](../api-conventions.md), [system-architecture.md](../../architecture/system-architecture.md), quy tắc `BR-NOTIF-01`, `BR-NOTIF-02`, `BR-ORDER-10`, `BR-ORDER-12`, `BR-INV-04`, `BR-DATA-02` và model `Notification`, `PrivateFile` trong [database-design.md](../../database/database-design.md).

---

## 1. Module `notifications`

### GET /api/notifications

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`, chỉ của chính `currentUser.id`)
- **Mục tiêu:** Lấy danh sách thông báo chuông (`NotificationType`, chỉ gồm 12 mã sự kiện bất đồng bộ quan trọng theo `BR-NOTIF-02`) và tổng số thông báo chưa đọc (`unreadCount`).

**Query:** `page` (`1`), `limit` (`20`, max `100`), `unreadOnly` (`boolean?`).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "unreadCount": 3,
    "items": [
      {
        "id": "uuid-notif",
        "type": "SHOP_APPROVAL_UPDATED",
        "title": "Hồ sơ mở cửa hàng đã bị từ chối",
        "content": "Giấy phép kinh doanh bị mờ, vui lòng nộp lại hồ sơ.",
        "referenceType": "SHOP",
        "referenceId": "uuid-shop",
        "isRead": false,
        "readAt": null,
        "createdAt": "2026-12-17T12:00:00.000Z"
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 12, "totalPages": 1 }
  }
}
```

**Bảng mã lỗi:** `401`, `403` (`ACCOUNT_LOCKED`).

### PATCH /api/notifications/:id/read

- **Quyền:** Đã đăng nhập (chủ sở hữu `notification.recipientId === currentUser.id`)
- **Params:** `id` (`UUID`)
- **Response thành công (`200`):** bản ghi `Notification` với `isRead: true`, `readAt`.
- **Bảng mã lỗi:** `401`, `403` (đánh dấu thông báo của người khác — `US-21`), `404`.

### PATCH /api/notifications/read-all

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Response thành công (`200`):** `{ "updatedCount": 3 }`
- **Bảng mã lỗi:** `401`, `403`.

---

## 2. Module `realtime` (Socket.IO — `ADR-0010`)

- **Cấu hình transport mặc định:** `transports: ['polling', 'websocket']` (kết nối qua HTTP long-polling trước rồi tự upgrade WebSocket).
- **Handshake (`auth.token`):** Client truyền JWT Access Token trong `socket.auth.token`. Server xác minh chữ ký JWT và `UserStatus === ACTIVE`; hợp lệ tự động `socket.join("user:" + userId)`, không hợp lệ từ chối kết nối. Khi tài khoản bị khóa `LOCKED` hoặc gọi `POST /api/auth/logout`, Server ngắt ngay toàn bộ socket trong room `user:<userId>`. Khi FE refresh token, cập nhật ngay `socket.auth.token`.
- **Sự kiện `notification:new` (Server → Room `user:<userId>`):**
  - Payload: `{ id, type, title, content, referenceType, referenceId, isRead: false, createdAt }` (thuộc 1 trong 12 mã `NotificationType`).
- **Sự kiện `room:reconstruction-progress` (Server → Room `user:<ownerId>`):**
  - Payload: `{ roomSpaceId, status: "PROCESSING" | "NEEDS_MORE_INPUT" | "PENDING_CONFIRMATION" | "FAILED", progressPercent?: number, message?: string }`. Không tạo bản ghi trong bảng `Notification` (`BR-NOTIF-02`).

---

## 3. Module `storage`

### POST /api/storage/public-images

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Mục tiêu:** Tải lên ảnh công khai (`JPEG`, `PNG`, `WebP`, tối đa `5 MB/ảnh`) cho sản phẩm, biến thể, logo/ảnh bìa shop, đánh giá, ảnh đại diện qua `Cloudinary` (hoặc `local` khi `STORAGE_DRIVER=local`). Không dùng cho tài liệu riêng tư.
- **Request (`multipart/form-data`):** field `file` (`binary`), optional `folder` (`products` | `shops` | `reviews` | `avatars`).
- **Response thành công (`201`):** `{ "url": "https://res.cloudinary.com/.../img.webp", "publicId": "rendvyn/products/...", "mimeType": "image/webp", "sizeBytes": 420100 }`.
- **Bảng mã lỗi:** `400` (sai định dạng hoặc video), `401`, `403`, `413` (`> 5 MB`), `502` (Cloudinary lỗi).

### POST /api/storage/private-files

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Mục tiêu:** Tải lên tệp riêng tư (hồ sơ xác minh shop `SHOP_VERIFICATION`, bằng chứng trả hàng `RETURN_EVIDENCE`, bằng chứng tranh chấp `DISPUTE_EVIDENCE`, minh chứng hoàn tiền COD `COD_REFUND_PROOF`) vào kho riêng tư và lưu bản ghi `PrivateFile`. **Không** trả về URL công khai.
- **Request (`multipart/form-data`):** field `file` (`JPEG`/`PNG`/`WebP`/`PDF`, tối đa `5 MB`), field `resourceType`, optional `resourceId`.
- **Response thành công (`201`):** `{ "id": "uuid-private-file", "resourceType": "SHOP_VERIFICATION", "mimeType": "application/pdf", "sizeBytes": 512000 }`.
- **Bảng mã lỗi:** `400`, `401`, `403`, `413`, `502`.

### GET /api/storage/private-files/:id

- **Quyền:** Chủ sở hữu file, bên liên quan đơn hàng/tranh chấp (`CUSTOMER` hoặc `SELLER` của đơn đó), hoặc `ADMIN`.
- **Mục tiêu:** Sau khi kiểm tra quyền ở BE, cấp Signed URL ngắn hạn (hoặc stream trực tiếp khi `STORAGE_DRIVER=local`).
- **Params:** `id` (`UUID` của `PrivateFile`)
- **Response thành công (`200`):** `{ "signedUrl": "https://.../signed?exp=...", "expiresInSeconds": 300 }` (hoặc stream nhị phân kèm `Content-Type` phù hợp).
- **Bảng mã lỗi:** `401`, `403` (không đủ quyền xem tài liệu riêng tư người khác), `404`.

---

## 4. Module `scheduler` (Internal Cron Jobs — `ADR-0009`)

Tất cả endpoint bên dưới chạy idempotent, bảo vệ bằng header bắt buộc `x-cron-secret: <CRON_SECRET>` (trả `401`/`403` nếu sai secret).

### POST /api/internal/jobs/orders-autocomplete

- **Mục tiêu:** Quét các đơn hàng `OrderStatus = DELIVERED` có `autoCompletePaused = false` và `autoCompleteAt <= now()`, chuyển sang `COMPLETED` (`BR-ORDER-10`).
- **Response (`200`):** `{ "processedCount": 4 }`.

### POST /api/internal/jobs/orders-sla-timeout

- **Mục tiêu:** (`BR-ORDER-12`)
  1. Quét đơn `PENDING_CONFIRMATION` quá `48 giờ` (`ORDER_CONFIRM_TIMEOUT_HOURS`), tự động hủy `CANCELLED`, nhả `reservedStock`, hoàn tiền nếu `PAID`, hoàn lượt mã, gửi `ORDER_CANCELLED` cho `CUSTOMER` & `SELLER`.
  2. Đánh dấu/mở quyền cho `CUSTOMER` mở `Dispute` với các `ReturnRequest` đang `PENDING` quá `3 ngày` (`RETURN_RESPONSE_TIMEOUT_DAYS`).
- **Response (`200`):** `{ "autoCancelledOrdersCount": 1, "expiredReturnRequestsCount": 2 }`.

### POST /api/internal/jobs/payments-expire

- **Mục tiêu:** Quét giao dịch `ONLINE_SANDBOX` đang `PENDING` có `expiresAt <= now()` (`30 phút`, `PAYMENT_EXPIRE_MINUTES`), chuyển sang `EXPIRED`, hủy đơn con liên kết sang `CANCELLED`, nhả `reservedStock`, hoàn lượt mã và gửi `PAYMENT_FAILED` cho `CUSTOMER` (`BR-INV-04`, `BR-PROMO-05`).
- **Response (`200`):** `{ "expiredTransactionsCount": 2 }`.

### POST /api/internal/jobs/scan-images-purge

- **Mục tiêu:** Quét các `ScanImage` đang `STORED_TEMPORARILY` có `expiresAt <= now()` (`24 giờ`, `SCAN_IMAGE_TTL_HOURS`) hoặc thuộc phòng đã `CONFIRMED`/`DELETED`, xóa file vật lý ở kho tạm và cập nhật `status = PURGED`, `storageKey = null`, `purgedAt = now()` (`BR-DATA-02`).
- **Response (`200`):** `{ "purgedImagesCount": 18 }`.

---

## 5. Module nội bộ `mail` & `ai`

- **`mail`:** Không mở REST endpoint; nhận event từ `auth` (OTP xác minh/đặt lại mật khẩu) và `EventBus` (email vận hành đơn/duyệt shop). Dev gửi qua Mailpit SMTP; deploy dùng Resend/Brevo HTTP API.
- **`ai` (`AiModule`):** Không mở REST endpoint trực tiếp; cung cấp adapter có timeout chặt (`AI_TIMEOUT_MS`), structured output JSON và câu dự phòng cho `rooms` (`POST /api/rooms/:id/designs/ai-suggest`) và `catalog` (`POST /api/products/image-search`). Chi tiết prompt/schema xem tại [ai-integration.md](../../ai-integration/ai-integration.md).

---

## 6. Module `health` (Kiểm tra tình trạng dịch vụ)

### GET /api/health

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Kiểm tra trạng thái sống của `BE_RendVyn` khi dev local hoặc kiểm tra đánh thức dịch vụ trên Render.
- **Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Hệ thống hoạt động bình thường",
  "data": {
    "status": "ok",
    "service": "BE_RendVyn",
    "timestamp": "2026-12-18T11:52:21.123Z"
  }
}
```

- **Bảng mã lỗi:** `429` (vượt giới hạn tần suất `@nestjs/throttler`), `500`.
