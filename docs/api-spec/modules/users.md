---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `users`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-AUTH-01`, `BR-AUTH-03`, `BR-CATALOG-04`, `BR-ORDER-03` và model `User`, `Address`, `WishlistItem` trong [database-design.md](../../database/database-design.md).

---

## GET /api/users/me

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Mục tiêu:** Lấy hồ sơ cá nhân, vai trò (`roles`) và trạng thái tài khoản (`status`).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "nguyen.an@example.com",
    "fullName": "Nguyễn Văn An",
    "phone": "0901234567",
    "avatarUrl": "https://res.cloudinary.com/.../avatar.webp",
    "roles": ["CUSTOMER", "SELLER"],
    "status": "ACTIVE",
    "emailVerifiedAt": "2026-12-17T08:00:00.000Z"
  }
}
```

**Bảng mã lỗi:** `401` (chưa đăng nhập), `403` (`ACCOUNT_LOCKED`).

---

## PATCH /api/users/me

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Mục tiêu:** Cập nhật họ tên, số điện thoại, ảnh đại diện (URL từ `/api/storage/public-images`).

**Request Body:**

```json
{
  "fullName": "Nguyễn Văn Bình",
  "phone": "0912345678",
  "avatarUrl": "https://res.cloudinary.com/.../avatar2.webp"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `fullName` | `string?` | `2–100` ký tự |
| `phone` | `string?` | SĐT Việt Nam `10` chữ số |
| `avatarUrl` | `string?` | URL hợp lệ hoặc `null` |

**Response thành công (`200`):** trả về object `user` mới như `GET /api/users/me`.

**Bảng mã lỗi:** `400` (validate lỗi), `401`, `403` (`ACCOUNT_LOCKED`).

---

## GET /api/users/me/addresses

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Lấy danh sách địa chỉ nhận hàng của khách hàng (sắp xếp `isDefault` lên đầu).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": [
    {
      "id": "uuid-address",
      "recipientName": "Nguyễn Văn An",
      "phone": "0901234567",
      "provinceCode": "79",
      "districtName": null,
      "wardName": "Phường Bến Nghé",
      "streetAddress": "123 Lê Lợi",
      "isDefault": true
    }
  ]
}
```

**Bảng mã lỗi:** `401`, `403` (thiếu vai trò `CUSTOMER` hoặc `ACCOUNT_LOCKED`).

---

## POST /api/users/me/addresses

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Thêm địa chỉ nhận hàng 2 cấp (`provinceCode`, `wardName`, `streetAddress`; `districtName` tùy chọn).

**Request Body:**

```json
{
  "recipientName": "Nguyễn Văn An",
  "phone": "0901234567",
  "provinceCode": "79",
  "districtName": null,
  "wardName": "Phường Bến Nghé",
  "streetAddress": "123 Lê Lợi",
  "isDefault": true
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `recipientName` | `string` | Bắt buộc, `2–100` ký tự |
| `phone` | `string` | Bắt buộc, SĐT hợp lệ |
| `provinceCode` | `string` | Bắt buộc, mã tỉnh/thành phố hợp lệ |
| `districtName` | `string?` | Tùy chọn (`null` nếu dùng địa chỉ 2 cấp sau 7/2025) |
| `wardName` | `string` | Bắt buộc, `2–100` ký tự |
| `streetAddress` | `string` | Bắt buộc, `3–200` ký tự |
| `isDefault` | `boolean?` | Mặc định `false` (nếu là địa chỉ đầu tiên tự đặt `true`) |

**Response thành công (`201`):** trả về bản ghi `Address` vừa tạo.

**Bảng mã lỗi:** `400`, `401`, `403`.

---

## PATCH /api/users/me/addresses/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu `address.userId === currentUser.id`)
- **Mục tiêu:** Sửa thông tin địa chỉ hoặc đặt làm mặc định (khi `isDefault: true`, tự đặt `false` các địa chỉ còn lại trong transaction).

**Params:** `id` (`UUID`)  
**Request Body:** cùng các trường tùy chọn như `POST /api/users/me/addresses`.

**Response thành công (`200`):** trả về bản ghi `Address` đã cập nhật.

**Bảng mã lỗi:** `400`, `401`, `403` (không phải chủ sở hữu), `404` (không tìm thấy địa chỉ).

---

## DELETE /api/users/me/addresses/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Xóa địa chỉ nhận hàng của bản thân.

**Params:** `id` (`UUID`)

**Response thành công (`200`):**

```json
{ "success": true, "message": "Đã xóa địa chỉ nhận hàng", "data": null }
```

**Bảng mã lỗi:** `401`, `403` (không phải chủ sở hữu), `404`.

---

## GET /api/users/me/wishlist

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Danh sách sản phẩm yêu thích có phân trang kèm giá thấp nhất hiện tại và tình trạng còn hàng.

**Query:** `page` (mặc định `1`), `limit` (mặc định `12`, tối đa `100`).

**Response thành công (`200`):** trả về `{ items: [{ id, productId, createdAt, product: { id, name, slug, thumbnailUrl, minPriceVnd, isInStock, status, shop: { id, name, slug } } }], pagination }`.

**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/users/me/wishlist

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Thêm sản phẩm `ACTIVE` vào danh sách yêu thích (chống trùng `Unique(userId, productId)`).

**Request Body:** `{ "productId": "uuid-product" }`

**Response thành công (`201`):** `{ "success": true, "message": "Đã thêm vào danh sách yêu thích", "data": { "id": "uuid-wishlist", "productId": "uuid-product" } }`

**Bảng mã lỗi:** `400`, `401`, `403`, `404` (sản phẩm không tồn tại/không `ACTIVE`), `409` (đã có trong wishlist).

---

## DELETE /api/users/me/wishlist/:productId

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Bỏ sản phẩm khỏi danh sách yêu thích.

**Params:** `productId` (`UUID`)

**Response thành công (`200`):** `{ "success": true, "message": "Đã bỏ khỏi danh sách yêu thích", "data": null }`

**Bảng mã lỗi:** `401`, `403`, `404`.

---

## GET /api/admin/users

- **Quyền:** `ADMIN`
- **Mục tiêu:** Tìm kiếm, lọc danh sách toàn bộ tài khoản người dùng.

**Query:** `page`, `limit`, `search` (email/tên), `role` (`CUSTOMER` | `SELLER` | `ADMIN`), `status` (`ACTIVE` | `LOCKED`).

**Response thành công (`200`):** `{ items: [{ id, email, fullName, phone, roles, status, emailVerifiedAt, createdAt }], pagination }`.

**Bảng mã lỗi:** `401`, `403` (không có vai trò `ADMIN`).

---

## PATCH /api/admin/users/:id/status

- **Quyền:** `ADMIN`
- **Mục tiêu:** Khóa (`LOCKED`) hoặc mở khóa (`ACTIVE`) tài khoản. Khi chuyển `LOCKED`, thu hồi mọi `RefreshToken` và ngắt ngay mọi socket trong room `user:<userId>`.

**Params:** `id` (`UUID`)  
**Request Body:**

```json
{
  "status": "LOCKED",
  "reason": "Vi phạm chính sách đánh giá ảo nhiều lần"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `status` | `UserStatus` | Bắt buộc: `ACTIVE` hoặc `LOCKED` |
| `reason` | `string?` | Tối đa `500` ký tự (khuyến nghị khi `LOCKED`) |

**Response thành công (`200`):** trả về bản ghi user sau cập nhật.

**Bảng mã lỗi:** `400` (tự khóa chính mình), `401`, `403`, `404`, `409` (trạng thái không đổi).
