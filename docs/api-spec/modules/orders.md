---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `orders`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-CART-03`, `BR-ORDER-01`..`12`, `BR-INV-03`..`05`, `BR-PROMO-04`, `BR-PROMO-05`, story `US-12`, `US-14`, `US-15` và các bảng `ShippingZoneRate`, `Order`, `OrderItem`, `OrderStatusHistory` trong [database-design.md](../../database/database-design.md).

---

## POST /api/orders/shipping-fee/preview

- **Quyền:** `CUSTOMER`
- **Mục tiêu:** Tính thử phí vận chuyển riêng cho từng đơn hàng theo shop dựa trên `addressId` (`provinceCode` người nhận vs `provinceCode` cửa hàng) theo bảng `ShippingZoneRate`.

**Request Body:**

```json
{
  "addressId": "uuid-address",
  "shopIds": ["uuid-shop-1", "uuid-shop-2"]
}
```

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "items": [
      { "shopId": "uuid-shop-1", "zoneCode": "SAME_PROVINCE", "zoneName": "Nội thành", "shippingFeeVnd": 30000 },
      { "shopId": "uuid-shop-2", "zoneCode": "CROSS_REGION", "zoneName": "Liên miền", "shippingFeeVnd": 120000 }
    ],
    "totalShippingFeeVnd": 150000
  }
}
```

**Bảng mã lỗi:** `400`, `401`, `403` (địa chỉ không thuộc user), `404`.

---

## POST /api/orders/checkout

- **Quyền:** `CUSTOMER`
- **Mục tiêu:** Kiểm tra giá, trạng thái `ACTIVE`, `availableStock`, tự động tách đơn theo từng `SELLER`, giữ `reservedStock` nguyên tử trong `prisma.$transaction`, phân bổ giảm giá xuống từng `OrderItem`, lưu snapshot, tạo giao dịch thanh toán (`1` cho `ONLINE_SANDBOX` chung, `1` cho mỗi đơn `COD`), chống trùng bằng `idempotencyKey`.

**Request Body:**

```json
{
  "idempotencyKey": "uuid-v4-client-generated",
  "addressId": "uuid-address",
  "cartItemIds": ["uuid-item-1", "uuid-item-2"],
  "paymentMethod": "ONLINE_SANDBOX",
  "shopPromoCodes": [{ "shopId": "uuid-shop-1", "code": "NOITHAT10" }],
  "platformPromoCode": "RENDVYN200K"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `idempotencyKey` | `string` | Bắt buộc (`10–100` ký tự) chống gửi trùng (`BR-ORDER-03`) |
| `addressId` | `UUID` | Bắt buộc, thuộc `currentUser.id` |
| `cartItemIds` | `UUID[]` | Tối thiểu `1` phần tử thuộc giỏ hàng của user |
| `paymentMethod` | `PaymentMethod` | `COD` hoặc `ONLINE_SANDBOX` |
| `shopPromoCodes` | `Array?` | Tối đa `1` mã cho mỗi `shopId` |
| `platformPromoCode` | `string?` | Tối đa `1` mã `PLATFORM` |

**Response thành công (`201`):**

```json
{
  "success": true,
  "message": "Đặt hàng thành công",
  "data": {
    "checkoutGroupId": "uuid-group",
    "paymentMethod": "ONLINE_SANDBOX",
    "paymentTransactions": [
      { "id": "uuid-payment-tx", "amountVnd": 6850000, "status": "PENDING", "expiresAt": "2026-12-17T14:59:00.000Z" }
    ],
    "orders": [
      { "id": "uuid-order-1", "orderCode": "RV-20261217-0001", "shopId": "uuid-shop-1", "totalVnd": 6850000, "status": "PENDING_CONFIRMATION" }
    ]
  }
}
```

**Bảng mã lỗi:** `400` (2 mã `SHOP` cùng shop, mã hết hạn, đơn online `< 15.000 VND`), `401`, `403` (`SELF_PURCHASE_FORBIDDEN` hoặc địa chỉ người khác), `409` (`OUT_OF_STOCK`, `PRICE_OR_STATUS_CHANGED`, `DUPLICATE_CHECKOUT` trùng `idempotencyKey`).

---

## GET /api/orders/me

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Danh sách đơn hàng của khách hàng đang đăng nhập kèm lọc trạng thái.

**Query:** `page`, `limit`, `status` (`OrderStatus?`).  
**Response thành công (`200`):** `{ items: [{ id, orderCode, status, paymentMethod, paymentStatus, totalVnd, shop: { id, name }, itemsPreview, createdAt }], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/orders/me/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu `order.customerId === currentUser.id`)
- **Mục tiêu:** Chi tiết đầy đủ 1 đơn hàng của khách hàng (snapshot món hàng, `allocatedDiscountVnd`, phí ship, địa chỉ, lịch sử trạng thái, thông tin giao dịch thanh toán).

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** trả về chi tiết `Order` + `items` + `statusHistory` + `paymentTransaction`.  
**Bảng mã lỗi:** `401`, `403` (đơn của người khác), `404`.

---

## POST /api/orders/me/:id/cancel

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Khách hủy đơn trước khi bàn giao vận chuyển (`PENDING_CONFIRMATION`, `CONFIRMED`, `PREPARING`), nhả `reservedStock`, hoàn lượt mã giảm giá nếu áp dụng (`BR-PROMO-05`), đổi `PaymentStatus = CANCELLED` (nếu `COD`/chưa trả) hoặc tạo `RefundRecord` (nếu `ONLINE_SANDBOX` đã `PAID`), gửi thông báo `ORDER_CANCELLED` cho `SELLER`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "reason": "Tôi muốn đổi sang kích thước lớn hơn" }` (`reason` `5–500` ký tự)  
**Response thành công (`200`):** `{ "id": "uuid-order", "status": "CANCELLED" }`  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (đơn đã từ `SHIPPING` trở đi).

---

## POST /api/orders/me/:id/confirm-delivery

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Khách xác nhận đã nhận hàng (`DELIVERED → COMPLETED`) khi không có `ReturnRequest`/`Dispute` đang mở.

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** `{ "id": "uuid-order", "status": "COMPLETED" }`  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (đơn chưa `DELIVERED` hoặc đang có `ReturnRequest` mở).

---

## GET /api/seller/orders

- **Quyền:** `SELLER` (chủ sở hữu shop)
- **Mục tiêu:** Danh sách đơn hàng thuộc cửa hàng mình. **Tự động lọc `isVisibleToSeller = true`** để ẩn toàn bộ đơn `ONLINE_SANDBOX` chưa `PAID` (`BR-ORDER-08`).

**Query:** `page`, `limit`, `status` (`OrderStatus?`), `search` (`orderCode`).  
**Response thành công (`200`):** `{ items: [...], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/seller/orders/:id

- **Quyền:** `SELLER` (chủ sở hữu `order.shop.ownerId === currentUser.id`)
- **Mục tiêu:** Xem chi tiết đầy đủ đơn hàng thuộc cửa hàng mình (chặn `404`/`403` nếu đơn `ONLINE_SANDBOX` chưa `PAID` hoặc của shop khác).

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** chi tiết `Order` + `items` + `shippingAddressSnapshot` + `statusHistory` + `returnRequests`.  
**Bảng mã lỗi:** `401`, `403`, `404`.

---

## PATCH /api/seller/orders/:id/status

- **Quyền:** `SELLER` (chủ sở hữu)
- **Mục tiêu:** Cập nhật tiến độ đơn hàng hợp lệ theo máy trạng thái `OrderStatus`:
  - `PENDING_CONFIRMATION → CONFIRMED`
  - `CONFIRMED → PREPARING`
  - `PREPARING → SHIPPING` (hoặc `DELIVERY_FAILED → SHIPPING`): bắt buộc `carrierName`, `trackingCode`; trừ thật `totalStock` và giảm `reservedStock` khi chuyển từ `PREPARING`.
  - `SHIPPING → DELIVERED`: đặt `autoCompleteAt = now + N ngày`; nếu `COD` tự chuyển giao dịch thanh toán sang `PAID`.
  - `SHIPPING → DELIVERY_FAILED`
  - `DELIVERY_FAILED → RETURNED_TO_SELLER`: cộng lại `totalStock` và hoàn tiền toàn phần nếu đã `PAID`.
  - `PENDING_CONFIRMATION`/`CONFIRMED`/`PREPARING → CANCELLED`: bắt buộc `reason`, nhả `reservedStock`, hoàn lượt mã & kích hoạt hoàn tiền nếu `PAID`.

**Params:** `id` (`UUID`)  
**Request Body:**

```json
{
  "status": "SHIPPING",
  "carrierName": "Giao Hàng Tiết Kiệm",
  "trackingCode": "GHTK99887766",
  "reason": null
}
```

**Response thành công (`200`):** bản ghi `Order` sau cập nhật.  
**Bảng mã lỗi:** `400` (thiếu `reason` khi hủy/từ chối, thiếu thông tin vận chuyển khi `SHIPPING`), `401`, `403`, `404`, `409` (bước chuyển trạng thái không hợp lệ).

---

## GET /api/admin/orders

- **Quyền:** `ADMIN`
- **Mục tiêu:** Theo dõi toàn bộ đơn hàng trên nền tảng.

**Query:** `page`, `limit`, `status`, `shopId`, `paymentMethod`, `search`.  
**Response thành công (`200`):** `{ items: [...], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/admin/shipping-rates

- **Quyền:** `ADMIN`
- **Mục tiêu:** Lấy danh sách cấu hình phí vận chuyển theo khu vực (`ShippingZoneRate`).

**Response thành công (`200`):** `[{ id, zoneCode, zoneName, feeVnd, isActive, updatedAt }]`.  
**Bảng mã lỗi:** `401`, `403`.

---

## PATCH /api/admin/shipping-rates/:id

- **Quyền:** `ADMIN`
- **Mục tiêu:** Cập nhật mức phí vận chuyển khu vực (`feeVnd >= 0`, `isActive`).

**Params:** `id` (`UUID`)  
**Request Body:** `{ "feeVnd": 35000, "isActive": true }`  
**Response thành công (`200`):** bản ghi `ShippingZoneRate` mới.  
**Bảng mã lỗi:** `400` (`feeVnd < 0`), `401`, `403`, `404`.
