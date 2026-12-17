---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `promotions`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-PROMO-01`..`05`, story `US-12`, `US-16` và bảng `Promotion`, `PromotionUsage` trong [database-design.md](../../database/database-design.md).

---

## GET /api/promotions/available

- **Quyền:** `CUSTOMER`
- **Mục tiêu:** Lấy danh sách các mã giảm giá `SHOP` (theo danh sách `shopIds` trong giỏ) và `PLATFORM` đang còn hiệu lực, còn lượt dùng để khách hàng chọn tại `/checkout`.

**Query:** `shopIds` (chuỗi UUID cách nhau dấu phẩy, tùy chọn).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "platformPromotions": [
      {
        "id": "uuid-promo",
        "code": "RENDVYN200K",
        "scope": "PLATFORM",
        "discountType": "FIXED_AMOUNT",
        "discountValue": 200000,
        "maxDiscountVnd": null,
        "minOrderValueVnd": 3000000,
        "startsAt": "2026-12-01T00:00:00.000Z",
        "endsAt": "2026-12-31T23:59:59.000Z"
      }
    ],
    "shopPromotionsByShopId": {}
  }
}
```

**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/promotions/preview

- **Quyền:** `CUSTOMER`
- **Mục tiêu:** Kiểm tra hợp lệ và tính thử mức giảm giá cho giỏ hàng sắp đặt (tối đa `1` mã `SHOP`/cửa hàng + `1` mã `PLATFORM`, phân bổ xuống từng đơn con và từng dòng hàng theo `BR-PROMO-04`).

**Request Body:**

```json
{
  "cartItemIds": ["uuid-item-1", "uuid-item-2"],
  "shopPromoCodes": [{ "shopId": "uuid-shop", "code": "NOITHAT10" }],
  "platformPromoCode": "RENDVYN200K"
}
```

**Response thành công (`200`):** trả về `totalShopDiscountVnd`, `totalPlatformDiscountVnd`, chi tiết `byShop: [{ shopId, shopDiscountVnd, platformDiscountVnd }]`.

**Bảng mã lỗi:** `400` (áp 2 mã `SHOP` cho cùng 1 shop, mã sai/hết hạn/hết lượt/chưa đạt đơn tối thiểu), `401`, `403`.

---

## GET /api/seller/promotions

- **Quyền:** `SELLER` (chủ sở hữu shop)
- **Mục tiêu:** Danh sách mã giảm giá phạm vi `SHOP` thuộc cửa hàng của mình.

**Query:** `page`, `limit`, `isActive` (`boolean?`).  
**Response thành công (`200`):** `{ items: [Promotion], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/seller/promotions

- **Quyền:** `SELLER` (bắt buộc shop `APPROVED`)
- **Mục tiêu:** Tạo mã giảm giá phạm vi `SHOP` cho cửa hàng mình (chặn `403` nếu cố truyền `scope = PLATFORM` hoặc `shopId` khác).

**Request Body:**

```json
{
  "code": "NOITHAT10",
  "discountType": "PERCENTAGE",
  "discountValue": 10,
  "maxDiscountVnd": 500000,
  "minOrderValueVnd": 2000000,
  "usageLimit": 100,
  "startsAt": "2026-12-18T00:00:00.000Z",
  "endsAt": "2026-12-31T23:59:59.000Z"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `code` | `string` | `4–30` ký tự chữ hoa/số viết liền |
| `discountType` | `DiscountType` | `FIXED_AMOUNT` hoặc `PERCENTAGE` |
| `discountValue` | `number` | `> 0`; nếu `PERCENTAGE` thì `1..100` |
| `maxDiscountVnd` | `number?` | Bắt buộc dương nếu muốn giới hạn khi `PERCENTAGE` |
| `minOrderValueVnd` | `number` | Số nguyên `>= 0` |
| `usageLimit` | `number?` | Số nguyên `> 0` hoặc `null` |
| `startsAt`, `endsAt` | `ISO 8601` | `startsAt < endsAt` |

**Response thành công (`201`):** bản ghi `Promotion` (`scope: "SHOP"`).  
**Bảng mã lỗi:** `400`, `401`, `403` (shop `SUSPENDED` hoặc cố tạo `PLATFORM`), `409` (trùng `code`).

---

## PATCH /api/seller/promotions/:id

- **Quyền:** `SELLER` (chủ sở hữu `promotion.shopId === currentShop.id`, shop `APPROVED` khi bật mới)
- **Mục tiêu:** Cập nhật thông số hoặc bật/tắt `isActive` mã `SHOP` của cửa hàng mình.

**Params:** `id` (`UUID`)  
**Request Body:** các trường tùy chọn của `Promotion` + `isActive` (`boolean`).  
**Response thành công (`200`):** bản ghi `Promotion` mới.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (giảm `usageLimit < usedCount` hoặc shop `SUSPENDED`).

---

## GET /api/admin/promotions

- **Quyền:** `ADMIN`
- **Mục tiêu:** Danh sách chương trình giảm giá toàn nền tảng (`PLATFORM`).

**Query:** `page`, `limit`, `isActive`.  
**Response thành công (`200`):** `{ items: [Promotion], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/admin/promotions

- **Quyền:** `ADMIN`
- **Mục tiêu:** Tạo mã giảm giá phạm vi `PLATFORM`.
- **Request Body:** cùng cấu trúc `POST /api/seller/promotions` (tự gán `scope: "PLATFORM"`, `shopId: null`).
- **Response thành công (`201`):** bản ghi `Promotion` (`scope: "PLATFORM"`).
- **Bảng mã lỗi:** `400`, `401`, `403`, `409` (trùng `code`).

---

## PATCH /api/admin/promotions/:id

- **Quyền:** `ADMIN`
- **Params:** `id` (`UUID`)
- **Request Body:** các trường tùy chọn của `Promotion` + `isActive`.
- **Response thành công (`200`):** bản ghi `Promotion` mới.
- **Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409`.
