---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `shops`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-AUTH-01`, `BR-CATALOG-04`, `BR-CATALOG-05`, story `US-07` và model `Shop` trong [database-design.md](../../database/database-design.md).

---

## GET /api/shops/:slug

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Xem hồ sơ công khai của một cửa hàng đang ở trạng thái `ShopApprovalStatus = APPROVED`. Cửa hàng ở trạng thái khác trả `404`.

**Params:** `slug` (`string`)

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "id": "uuid-shop",
    "name": "Nội Thất Bắc Âu",
    "slug": "noi-that-bac-au",
    "description": "Chuyên sofa và bàn ăn gỗ tự nhiên",
    "logoUrl": "https://res.cloudinary.com/.../logo.webp",
    "provinceCode": "79",
    "approvalStatus": "APPROVED",
    "productCount": 24,
    "averageRating": 4.8,
    "createdAt": "2026-12-01T08:00:00.000Z"
  }
}
```

**Bảng mã lỗi:** `404` (shop không tồn tại, chưa duyệt hoặc đang `SUSPENDED`).

---

## POST /api/shops/apply

- **Quyền:** `CUSTOMER`
- **Mục tiêu:** Tài khoản `CUSTOMER` nộp hồ sơ mở cửa hàng (`PENDING_APPROVAL`) kèm tài liệu xác minh đã tải lên `PrivateFile`, đồng thời gửi thông báo `SHOP_PENDING_APPROVAL` cho `ADMIN`.

**Request Body:**

```json
{
  "name": "Nội Thất Bắc Âu",
  "description": "Chuyên sofa và bàn ăn gỗ tự nhiên",
  "logoUrl": "https://res.cloudinary.com/.../logo.webp",
  "provinceCode": "79",
  "verificationDocFileId": "uuid-private-file"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `name` | `string` | Bắt buộc, `3–100` ký tự |
| `description` | `string?` | Tối đa `1000` ký tự |
| `logoUrl` | `string?` | URL ảnh từ `/api/storage/public-images` |
| `provinceCode` | `string` | Bắt buộc, mã tỉnh/thành xuất hàng (để tính phí ship) |
| `verificationDocFileId` | `UUID` | Bắt buộc, ID `PrivateFile` loại `SHOP_VERIFICATION` thuộc `currentUser.id` |

**Response thành công (`201`):** trả về bản ghi `Shop` với `approvalStatus: "PENDING_APPROVAL"`.

**Bảng mã lỗi:** `400` (`verificationDocFileId` không hợp lệ), `401`, `403`, `409` (`SHOP_ALREADY_EXISTS` — mỗi user tối đa 1 shop trong MVP hoặc trùng tên/slug).

---

## GET /api/shops/me

- **Quyền:** `CUSTOMER` / `SELLER` (chủ sở hữu shop)
- **Mục tiêu:** Lấy thông tin cửa hàng của chính người dùng đang đăng nhập (kèm `approvalStatus` và `rejectionReason` nếu bị `REJECTED`/`SUSPENDED`).

**Response thành công (`200`):** trả về object `Shop` kèm `verificationDocFileId` (để mở Signed URL qua `/api/storage/private-files/:id`). Nếu user chưa từng nộp hồ sơ trả `404` (`SHOP_NOT_FOUND`).

**Bảng mã lỗi:** `401`, `403`, `404` (`SHOP_NOT_FOUND`).

---

## PATCH /api/shops/me

- **Quyền:** `CUSTOMER` / `SELLER` (chủ sở hữu shop `shop.ownerId === currentUser.id`)
- **Mục tiêu:** Cập nhật thông tin cửa hàng (logo, mô tả, tên, tỉnh xuất hàng). Nếu cửa hàng đang `REJECTED` và gửi lại hồ sơ (có thể kèm `verificationDocFileId` mới), trạng thái chuyển về `PENDING_APPROVAL` và tạo `SHOP_PENDING_APPROVAL` cho `ADMIN`.

**Request Body:** các trường tùy chọn của `Shop` (`name`, `description`, `logoUrl`, `provinceCode`, `verificationDocFileId`).

**Response thành công (`200`):** trả về object `Shop` sau cập nhật.

**Bảng mã lỗi:** `400`, `401`, `403` (không phải chủ sở hữu), `409` (shop đang `SUSPENDED` không được sửa hồ sơ; hoặc tên mới trùng shop khác).

---

## GET /api/admin/shops

- **Quyền:** `ADMIN`
- **Mục tiêu:** Lấy danh sách cửa hàng toàn nền tảng kèm bộ lọc `ShopApprovalStatus` và tìm kiếm.

**Query:** `page`, `limit`, `status` (`PENDING_APPROVAL` | `APPROVED` | `REJECTED` | `SUSPENDED`), `search`.

**Response thành công (`200`):** `{ items: [{ id, name, slug, provinceCode, approvalStatus, verificationDocFileId, rejectionReason, owner: { id, email, fullName }, createdAt }], pagination }`.

**Bảng mã lỗi:** `401`, `403`.

---

## PATCH /api/admin/shops/:id/review

- **Quyền:** `ADMIN`
- **Mục tiêu:** Duyệt (`APPROVED`), từ chối (`REJECTED`), tạm khóa (`SUSPENDED`) hoặc mở lại (`APPROVED`) cửa hàng:
  - Khi duyệt `APPROVED`: bổ sung vai trò `SELLER` vào `User.roles` của chủ shop.
  - Khi `SUSPENDED`: ẩn toàn bộ sản phẩm shop khỏi tìm kiếm công khai, đơn cũ tiếp tục xử lý.
  - Tạo thông báo `SHOP_APPROVAL_UPDATED` cho chủ shop qua `EventBus`.

**Params:** `id` (`UUID`)  
**Request Body:**

```json
{
  "approvalStatus": "REJECTED",
  "rejectionReason": "Giấy phép kinh doanh bị mờ, vui lòng chụp rõ nét hơn"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `approvalStatus` | `ShopApprovalStatus` | Bắt buộc: `APPROVED`, `REJECTED`, `SUSPENDED` |
| `rejectionReason` | `string?` | Bắt buộc (`10–500` ký tự) khi `REJECTED` hoặc `SUSPENDED` |

**Response thành công (`200`):** trả về bản ghi `Shop` sau cập nhật.

**Bảng mã lỗi:** `400` (thiếu lý do khi từ chối/khóa), `401`, `403`, `404`, `409` (bước chuyển `ShopApprovalStatus` không hợp lệ theo `enum.md`).
