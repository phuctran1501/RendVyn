---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `reviews`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-REVIEW-01`..`04`, `BR-ORDER-12`, story `US-17` và bảng `Review`, `ReviewReport` trong [database-design.md](../../database/database-design.md).

---

## GET /api/products/:productId/reviews

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Lấy danh sách đánh giá đang `ReviewModerationStatus = VISIBLE` của một sản phẩm (kèm phản hồi của `SELLER`, điểm trung bình và phân bố 1–5 sao).

**Params:** `productId` (`UUID`)  
**Query:** `page`, `limit`, `rating` (`1..5?`).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "summary": { "averageRating": 4.8, "totalReviews": 15 },
    "items": [
      {
        "id": "uuid-review",
        "rating": 5,
        "comment": "Gỗ chắc chắn, màu đúng như xem 3D",
        "imageUrls": ["https://res.cloudinary.com/.../review1.webp"],
        "customer": { "id": "uuid-user", "fullName": "Nguyễn Văn An", "avatarUrl": null },
        "sellerReply": "Cảm ơn bạn đã tin tưởng Nội Thất Bắc Âu!",
        "sellerRepliedAt": "2026-12-17T10:00:00.000Z",
        "createdAt": "2026-12-16T15:30:00.000Z"
      }
    ],
    "pagination": { "page": 1, "limit": 10, "total": 15, "totalPages": 2 }
  }
}
```

**Bảng mã lỗi:** `400`, `404`.

---

## POST /api/reviews

- **Quyền:** `CUSTOMER` (chủ sở hữu đơn hàng `COMPLETED`)
- **Mục tiêu:** Tạo đánh giá `1–5` sao kèm nhận xét và ảnh thực tế cho đúng `1` `orderItemId` thuộc đơn đã `COMPLETED`. Chặn `403` nếu chưa có đơn `COMPLETED` hoặc tự đánh giá sản phẩm của shop mình (`BR-ORDER-12`).

**Request Body:**

```json
{
  "orderItemId": "uuid-order-item",
  "rating": 5,
  "comment": "Gỗ chắc chắn, giao đúng hẹn",
  "imageUrls": ["https://res.cloudinary.com/.../review1.webp"]
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `orderItemId` | `UUID` | Bắt buộc, thuộc đơn `COMPLETED` của `currentUser.id` |
| `rating` | `number` | Bắt buộc, số nguyên `1..5` |
| `comment` | `string?` | Tối đa `1000` ký tự |
| `imageUrls` | `string[]?` | Tối đa `5` URL ảnh từ `/api/storage/public-images` |

**Response thành công (`201`):** bản ghi `Review` vừa tạo với `moderationStatus: "VISIBLE"`.  
**Bảng mã lỗi:** `400`, `401`, `403` (chưa `COMPLETED`, đơn của người khác, hoặc tự đánh giá shop mình), `404`, `409` (`orderItemId` này đã được đánh giá rồi).

---

## POST /api/reviews/:id/reply

- **Quyền:** `SELLER` (chủ sở hữu cửa hàng bán sản phẩm được đánh giá)
- **Mục tiêu:** Tạo mới hoặc cập nhật `sellerReply` của chính shop cho đánh giá đó (không thể sửa `rating`, `comment`, `imageUrls` của khách hàng).

**Params:** `id` (`UUID` của `Review`)  
**Request Body:** `{ "reply": "Cảm ơn bạn đã ủng hộ cửa hàng!" }` (`5–500` ký tự)  
**Response thành công (`200`):** bản ghi `Review` đã gắn `sellerReply` & `sellerRepliedAt`.  
**Bảng mã lỗi:** `400`, `401`, `403` (không phải chủ shop của sản phẩm hoặc shop `SUSPENDED`), `404`.

---

## POST /api/reviews/:id/report

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`)
- **Mục tiêu:** Báo cáo đánh giá vi phạm (`ReviewReport`), chuyển `Review.moderationStatus` sang `REPORTED` (tăng badge đếm Admin Dashboard). Chặn báo cáo trùng từ cùng 1 tài khoản.

**Params:** `id` (`UUID` của `Review`)  
**Request Body:** `{ "reason": "Đánh giá chứa ngôn từ xúc phạm / spam quảng cáo" }` (`5–500` ký tự)  
**Response thành công (`201`):** `{ "reportId": "uuid-report", "moderationStatus": "REPORTED" }`.  
**Bảng mã lỗi:** `400`, `401`, `404`, `409` (tài khoản này đã báo cáo đánh giá này rồi).

---

## GET /api/admin/reviews/reported

- **Quyền:** `ADMIN`
- **Mục tiêu:** Lấy danh sách các đánh giá đang ở trạng thái `ReviewModerationStatus = REPORTED` kèm chi tiết các báo cáo vi phạm (`ReviewReport`).

**Query:** `page`, `limit`.  
**Response thành công (`200`):** `{ items: [{ id, product, customer, rating, comment, imageUrls, moderationStatus, reports: [{ id, reporter, reason, createdAt }] }], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## PATCH /api/admin/reviews/:id/moderate

- **Quyền:** `ADMIN`
- **Mục tiêu:** Kiểm duyệt chuyển trạng thái đánh giá sang `HIDDEN` (ẩn khỏi sản phẩm) hoặc `VISIBLE` (giữ/khôi phục hiển thị).

**Params:** `id` (`UUID` của `Review`)  
**Request Body:** `{ "moderationStatus": "HIDDEN" }` (`VISIBLE` hoặc `HIDDEN`)  
**Response thành công (`200`):** bản ghi `Review` sau kiểm duyệt.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`.
