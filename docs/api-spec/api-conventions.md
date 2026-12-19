---
status: approved
updated: 2026-12-19
---

# Quy ước API

Quy ước chung cho mọi endpoint REST của Backend **NestJS (`BE_RendVyn/`)**. Chi tiết từng endpoint nằm ở [api-spec.md](api-spec.md), công nghệ ở [STACK.md](../../STACK.md).

## URL

- Tiền tố `/api/<module>`, dùng tên tài nguyên **số nhiều** (hoặc danh từ tập hợp như `auth`, `cart`) chữ thường, nhiều từ thì kebab-case, khớp tên module trong [system-architecture.md](../architecture/system-architecture.md) mục 3. Ví dụ: `/api/products`, `/api/orders/:id`, `/api/rooms/:id`.
- Tài nguyên con tối đa 2 cấp. Ví dụ: `/api/rooms/:id/designs`, `/api/products/:id/variants`.
- Hành động không phải CRUD dùng động từ ở cuối: `POST /api/orders/:id/cancel`, `PATCH /api/admin/shops/:id/review`.
- Các endpoint phục vụ tác vụ nội bộ (cron) đặt dưới `/api/internal/jobs/*` và bảo vệ bằng header `x-cron-secret` (`CRON_SECRET`).
- Không đánh phiên bản trong URL khi chưa có client cũ cần giữ.

| Việc | Method |
| --- | --- |
| Lấy danh sách, xem chi tiết | `GET` |
| Tạo mới, hành động | `POST` |
| Sửa một phần, chuyển trạng thái | `PATCH` |
| Ẩn hoặc xóa | `DELETE`, hoặc `PATCH` đổi trạng thái nếu dữ liệu phải giữ lại |

## Request

- JSON dùng `camelCase`. Ngày giờ gửi chuỗi ISO 8601 chuẩn `UTC`.
- Tiền tệ `VND` truyền số nguyên (`Int`).
- Upload file dùng `multipart/form-data`, ghi rõ tên field, định dạng (`JPEG`, `PNG`, `WebP`) và dung lượng tối đa (`5 MB/ảnh`) trong spec.
- Xác thực bằng header `Authorization: Bearer <accessToken>`. Refresh Token chỉ truyền qua cookie `httpOnly` ở `/api/auth/*`, xem [auth.md](modules/auth.md).
- Route webhook Stripe (`/api/payments/webhook/stripe`) phải giữ nguyên `rawBody` để xác minh chữ ký `Stripe-Signature`.
- Body, query, params đều validate ở BE qua `ValidationPipe` (`whitelist: true`). Trường không khai báo trong DTO bị tự động loại bỏ.

## Response

Thành công:

```json
{ "success": true, "message": "Tạo sản phẩm thành công", "data": {} }
```

Danh sách có phân trang:

```json
{
  "success": true,
  "message": "",
  "data": {
    "items": [],
    "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
  }
}
```

- Phân trang bằng query `page`, `limit`. Mặc định `page=1`, `limit=10`, tối đa `100`.

Thất bại:

```json
{
  "success": false,
  "message": "Email đã được sử dụng",
  "errorCode": "EMAIL_ALREADY_EXISTS",
  "errors": [{ "field": "email", "message": "Email đã được sử dụng" }]
}
```

- `message` viết tiếng Việt có dấu, FE hiển thị nguyên văn, không tự bịa thông báo.
- `errorCode` tùy chọn (chuỗi `UPPER_SNAKE_CASE`) dùng khi FE cần rẽ nhánh theo mã lỗi nghiệp vụ đặc biệt (ví dụ `AI_FALLBACK_USED`, `OUT_OF_STOCK`, `ROOM_NOT_CONFIRMED`).
- `errors` chỉ có khi lỗi validate đầu vào (`class-validator`).
- Ngày giờ trả về là chuỗi ISO 8601 theo `UTC`. FE đổi sang `UTC+7` bằng `dayjs`.
- Không trả trường nhạy cảm: mật khẩu băm, refresh token, mã OTP, bí mật API, đường dẫn file quét phòng riêng tư của người khác.

## Mã trạng thái

| Mã | Khi nào |
| --- | --- |
| `200` | Thành công |
| `201` | Tạo mới thành công |
| `400` | Dữ liệu sai định dạng hoặc vi phạm quy tắc nghiệp vụ |
| `401` | Chưa đăng nhập, token sai hoặc hết hạn |
| `403` | Đã đăng nhập nhưng không đủ vai trò, không phải chủ sở hữu, hoặc tài khoản bị `LOCKED` (`errorCode: ACCOUNT_LOCKED`, theo `BR-AUTH-03`) |
| `404` | Không tìm thấy, hoặc không có quyền biết tài nguyên tồn tại |
| `409` | Xung đột trạng thái: trùng `idempotencyKey`, vượt `availableStock`, sai trạng thái chuyển đổi |
| `413` | File vượt dung lượng tối đa |
| `429` | Vượt giới hạn tần suất (`@nestjs/throttler`) |
| `500` | Lỗi chưa lường trước, kèm `requestId` trong log để tra cứu |
| `502` / `503` | Dịch vụ ngoài (Stripe, Cloudinary, Email) tạm thời không phản hồi hoặc lỗi |

## Tài liệu

- `docs/api-spec/api-spec.md` là **nguồn chuẩn** cho contract FE–BE. **Endpoint chưa có trong `api-spec.md` thì chưa tính là xong.**
- `@nestjs/swagger` phục vụ giao diện thử nghiệm API khi phát triển local/dev, không thay thế cho `api-spec.md`.
- Đổi contract đang được FE dùng thì cập nhật `api-spec.md` cùng lúc và đồng bộ `src/api/` phía FE.

## Chưa chốt

_Chưa có._
