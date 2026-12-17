---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `returns`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-ORDER-06`, `BR-ORDER-10`, `BR-INV-05`, `BR-PAY-05`, `BR-PAY-06`, story `US-14`, `US-15` và bảng `ReturnRequest`, `ReturnRequestItem` trong [database-design.md](../../database/database-design.md). MVP chỉ hỗ trợ trả hàng và hoàn tiền (không đổi hàng).

---

## POST /api/returns

- **Quyền:** `CUSTOMER` (chủ sở hữu đơn hàng)
- **Mục tiêu:** Tạo yêu cầu trả hàng/hoàn tiền theo từng món cho đơn đang `OrderStatus = DELIVERED`. Tự động tính `refundAmountVnd = (unitPriceVnd - allocatedDiscountVnd / orderItem.quantity) * returnQuantity`, đặt `autoCompletePaused = true` trên `Order`, và gửi `RETURN_REQUEST_CREATED` cho `SELLER`.

**Request Body:**

```json
{
  "orderId": "uuid-order",
  "reason": "Bàn trà bị trầy mặt gỗ khi mở hộp",
  "evidenceFileIds": ["uuid-private-file-1", "uuid-private-file-2"],
  "items": [
    { "orderItemId": "uuid-order-item", "quantity": 1 }
  ]
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `orderId` | `UUID` | Bắt buộc, đơn phải ở `DELIVERED` |
| `reason` | `string` | Bắt buộc, `10–500` ký tự |
| `evidenceFileIds` | `UUID[]` | `1–5` ID `PrivateFile` loại `RETURN_EVIDENCE` |
| `items` | `Array` | Tối thiểu `1` món thuộc `orderId`, `1 <= quantity <= orderItem.quantity` (chưa trả) |

**Response thành công (`201`):** trả về `ReturnRequest` kèm `items` (có `refundAmountVnd`) và `status: "PENDING"`.  
**Bảng mã lỗi:** `400` (thiếu bằng chứng/số lượng sai), `401`, `403`, `404`, `409` (đơn không ở `DELIVERED` hoặc món đã gửi yêu cầu trước đó).

---

## GET /api/returns/me

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Danh sách yêu cầu trả hàng của khách hàng đang đăng nhập.

**Query:** `page`, `limit`, `status` (`ReturnRequestStatus?`).  
**Response thành công (`200`):** `{ items: [{ id, orderId, orderCode, status, reason, sellerNote, evidenceFileIds, rejectedAt, items, refundRecord, createdAt }], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/seller/returns

- **Quyền:** `SELLER` (chủ sở hữu shop)
- **Mục tiêu:** Danh sách yêu cầu trả hàng thuộc các đơn của cửa hàng mình.

**Query:** `page`, `limit`, `status` (`ReturnRequestStatus?`).  
**Response thành công (`200`):** `{ items: [...], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## PATCH /api/seller/returns/:id/approve

- **Quyền:** `SELLER` (chủ sở hữu đơn hàng của `ReturnRequest`)
- **Mục tiêu:** Chấp thuận yêu cầu trả hàng (`PENDING → APPROVED`) và gửi `RETURN_REFUND_PROCESSED` cho `CUSTOMER`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "sellerNote": "Vui lòng đóng gói và gửi hoàn về địa chỉ kho shop" }` (`sellerNote` tùy chọn)  
**Response thành công (`200`):** `ReturnRequest` với `status: "APPROVED"`.  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (không ở `PENDING`).

---

## PATCH /api/seller/returns/:id/reject

- **Quyền:** `SELLER` (chủ sở hữu đơn hàng của `ReturnRequest`)
- **Mục tiêu:** Từ chối yêu cầu trả hàng (`PENDING → REJECTED`) kèm lý do bắt buộc, ghi `rejectedAt = now()` để mở cửa sổ `K=3 ngày` cho khách mở tranh chấp, cập nhật `autoCompleteAt = now() + 3 ngày` (và mở lại đếm tự động), gửi `RETURN_REFUND_PROCESSED` cho `CUSTOMER`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "sellerNote": "Sản phẩm hư hại do lắp đặt sai hướng dẫn, không phải lỗi vận chuyển" }` (`sellerNote` bắt buộc `10–500` ký tự)  
**Response thành công (`200`):** `ReturnRequest` với `status: "REJECTED"`.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (không ở `PENDING`).

---

## PATCH /api/seller/returns/:id/confirm-received

- **Quyền:** `SELLER` (chủ sở hữu đơn hàng của `ReturnRequest`)
- **Mục tiêu:** Xác nhận hàng trả lại đã thực tế hoàn về kho (`APPROVED → ITEM_RETURNED`), cộng lại `totalStock` cho từng biến thể trong `prisma.$transaction`, tạo `RefundRecord(PENDING)` và:
  - Nếu `ONLINE_SANDBOX`: gọi Stripe Refund sau transaction (`SUCCEEDED` → chuyển `ReturnRequest` sang `COMPLETED` & cập nhật `PaymentStatus`; nếu lỗi giữ `FAILED` để `ADMIN` retry).
  - Nếu `COD` đã `PAID`: tạo `RefundRecord` phương thức `MANUAL_BANK_TRANSFER` chờ `SELLER` xác nhận minh chứng tại `/api/seller/refunds/:id/confirm-cod`.

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** `{ returnRequest, refundRecord }`.  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (không ở `APPROVED`), `502` (Stripe refund lỗi — `RefundRecord` vẫn được lưu ở trạng thái `FAILED`).
