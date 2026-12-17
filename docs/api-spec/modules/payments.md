---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `payments`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-PAY-01`..`06`, `BR-INV-04`, story `US-13` và bảng `PaymentTransaction`, `PaymentTransactionOrder`, `ProcessedWebhookEvent`, `RefundRecord` trong [database-design.md](../../database/database-design.md). Lưu ý Stripe xử lý `VND` là *zero-decimal currency* (`>= 15.000 VND`).

---

## POST /api/payments/stripe/session

- **Quyền:** `CUSTOMER` (chủ sở hữu giao dịch)
- **Mục tiêu:** Khởi tạo (hoặc lấy lại) phiên Stripe Checkout Test Mode cho giao dịch `ONLINE_SANDBOX` đang ở `PENDING` hoặc `FAILED` (idempotent).

**Request Body:**

```json
{
  "paymentTransactionId": "uuid-payment-tx",
  "successUrl": "https://rendvyn.example.com/checkout/result?transactionId=uuid-payment-tx",
  "cancelUrl": "https://rendvyn.example.com/checkout/result?transactionId=uuid-payment-tx&cancelled=1"
}
```

**Response thành công (`200` / `201`):**

```json
{
  "success": true,
  "message": "Đã tạo phiên thanh toán Stripe",
  "data": {
    "paymentTransactionId": "uuid-payment-tx",
    "checkoutUrl": "https://checkout.stripe.com/c/pay/cs_test_...",
    "expiresAt": "2026-12-17T14:59:00.000Z"
  }
}
```

**Bảng mã lỗi:** `400` (`amountVnd < 15000`), `401`, `403` (không phải chủ giao dịch), `404`, `409` (giao dịch đã `PAID` hoặc `EXPIRED`), `502` (Stripe lỗi).

---

## POST /api/payments/webhook/stripe

- **Quyền:** Hệ thống (xác minh chữ ký `Stripe-Signature` từ `rawBody`)
- **Mục tiêu:** Nhận webhook từ Stripe (`checkout.session.completed`, `checkout.session.expired`, `payment_intent.payment_failed`, `charge.refunded`). Kiểm tra idempotency qua `ProcessedWebhookEvent(providerEventId)` trong `prisma.$transaction`:
  - Nếu `checkout.session.completed` trong hạn: chuyển `PaymentStatus = PAID`, bật `isVisibleToSeller = true` trên các `Order` liên kết, gửi `PAYMENT_SUCCEEDED` cho `CUSTOMER` và `NEW_ORDER_FOR_SELLER` cho từng `SELLER`.
  - Nếu webhook báo `PAID` sau khi giao dịch đã `EXPIRED` (kho đã nhả): giữ đơn `CANCELLED`, tự động tạo `RefundRecord` toàn phần qua Stripe (`LATE_PAYMENT_AFTER_EXPIRY`), thông báo `CUSTOMER` và cảnh báo `ADMIN` (`BR-PAY-06`).

**Header bắt buộc:** `Stripe-Signature`  
**Request Body:** Raw JSON payload từ Stripe (`rawBody` được bảo toàn).

**Response thành công (`200`):** `{ "received": true }` (nếu event trùng `providerEventId` vẫn trả `200 { received: true }` mà không ghi lại).

**Bảng mã lỗi:** `400` (chữ ký `Stripe-Signature` không hợp lệ).

---

## POST /api/payments/me/:transactionId/sync

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Đối chiếu chủ động trạng thái từ Stripe API khi webhook tới chậm (idempotent, dùng chung handler với webhook nếu đã `PAID` trên Stripe).

**Params:** `transactionId` (`UUID`)  
**Response thành công (`200`):** trả về bản ghi `PaymentTransaction` mới nhất sau đồng bộ.  
**Bảng mã lỗi:** `401`, `403`, `404`, `502` (Stripe không phản hồi).

---

## GET /api/payments/me/:transactionId

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Xem trạng thái thanh toán hiện tại, danh sách đơn con liên kết và lịch sử hoàn tiền (`RefundRecord`).

**Params:** `transactionId` (`UUID`)  
**Response thành công (`200`):** `{ id, paymentMethod, status, amountVnd, refundedAmountVnd, expiresAt, paidAt, orders: [...], refunds: [{ id, orderId, method, status, amountVnd, reason, createdAt }] }`.  
**Bảng mã lỗi:** `401`, `403`, `404`.

---

## POST /api/seller/refunds/:id/confirm-cod

- **Quyền:** `SELLER` (chủ sở hữu đơn hàng của `RefundRecord`)
- **Mục tiêu:** Xác nhận đã chuyển khoản hoàn tiền thủ công cho đơn `COD` đã `PAID` (`method = MANUAL_BANK_TRANSFER`) kèm `proofFileId` riêng tư (`PrivateFile`), chuyển `RefundRecord → SUCCEEDED`, cập nhật `PaymentStatus` (`PARTIALLY_REFUNDED`/`REFUNDED`) và chuyển `ReturnRequest → COMPLETED` (nếu có).

**Params:** `id` (`UUID` của `RefundRecord`)  
**Request Body:** `{ "proofFileId": "uuid-private-file", "note": "Đã chuyển khoản VCB cho khách hàng" }`

**Response thành công (`200`):** bản ghi `RefundRecord` với `status: "SUCCEEDED"`.  
**Bảng mã lỗi:** `400` (thiếu `proofFileId`), `401`, `403`, `404`, `409` (không phải `MANUAL_BANK_TRANSFER` hoặc đã `SUCCEEDED`).

---

## GET /api/admin/payments

- **Quyền:** `ADMIN`
- **Mục tiêu:** Theo dõi toàn bộ giao dịch thanh toán và hàng đợi `RefundRecord` (đặc biệt lọc các lệnh hoàn tiền `FAILED` cần retry).

**Query:** `page`, `limit`, `status` (`PaymentStatus?`), `paymentMethod` (`PaymentMethod?`), `refundStatus` (`RefundStatus?`).  
**Response thành công (`200`):** `{ items: [{ id, paymentMethod, status, amountVnd, refundedAmountVnd, providerRef, expiresAt, paidAt, orders, refunds }], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/admin/refunds/:id/retry

- **Quyền:** `ADMIN`
- **Mục tiêu:** Thử lại lệnh hoàn tiền Stripe cho `RefundRecord` có `method = STRIPE` và `status = FAILED` (`BR-PAY-06`). Chỉ chuyển `SUCCEEDED` và kết thúc `ReturnRequest` khi Stripe trả thành công.

**Params:** `id` (`UUID` của `RefundRecord`)  
**Response thành công (`200`):** bản ghi `RefundRecord` mới (`SUCCEEDED` hoặc giữ `FAILED` nếu Stripe tiếp tục lỗi).  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (không ở `FAILED` hoặc là `MANUAL_BANK_TRANSFER`), `502` (Stripe lỗi).
