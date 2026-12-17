---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `disputes`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-AUTH-02`, `BR-ORDER-10`, `BR-ORDER-12`, story `US-18` và bảng `Dispute`, `DisputeEvidence` trong [database-design.md](../../database/database-design.md). Tài liệu bằng chứng lưu ở `PrivateFile` (`DISPUTE_EVIDENCE`).

---

## POST /api/disputes

- **Quyền:** `CUSTOMER` (chủ sở hữu đơn hàng / yêu cầu trả hàng)
- **Mục tiêu:** Mở khiếu nại tranh chấp (`DisputeStatus = OPEN`) khi `ReturnRequest` bị `REJECTED` (trong hạn `K=3 ngày`) hoặc quá hạn `3 ngày` `SELLER` chưa phản hồi (`BR-ORDER-12`), tạm dừng `autoCompletePaused = true` trên `Order`, và phát thông báo `DISPUTE_OPENED` cho cả `ADMIN` và `SELLER`.

**Request Body:**

```json
{
  "orderId": "uuid-order",
  "returnRequestId": "uuid-return-request",
  "note": "Video mở hộp và ảnh chụp cho thấy góc bàn vỡ sẵn từ lúc nhận hàng",
  "fileIds": ["uuid-private-file-1"]
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `orderId` | `UUID` | Bắt buộc, thuộc `currentUser.id` |
| `returnRequestId` | `UUID?` | Bắt buộc nếu mở từ `ReturnRequest` bị từ chối/quá hạn |
| `note` | `string` | Bắt buộc, `10–1000` ký tự |
| `fileIds` | `UUID[]?` | Danh sách ID `PrivateFile` loại `DISPUTE_EVIDENCE` |

**Response thành công (`201`):** trả về `Dispute` với `status: "OPEN"`.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (quá hạn kháng nghị `K=3 ngày` hoặc đã có tranh chấp cho `returnRequestId` này).

---

## GET /api/disputes/me

- **Quyền:** `CUSTOMER` hoặc `SELLER` (bên liên quan)
- **Mục tiêu:** Danh sách tranh chấp thuộc về `CUSTOMER` (người mua) hoặc `SELLER` (chủ shop của đơn hàng).

**Query:** `page`, `limit`, `status` (`DisputeStatus?`), `roleView` (`CUSTOMER` | `SELLER` — dùng khi tài khoản giữ đồng thời 2 vai trò).  
**Response thành công (`200`):** `{ items: [{ id, orderId, orderCode, returnRequestId, status, resolutionType, createdAt, updatedAt }], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/disputes/:id

- **Quyền:** `CUSTOMER` / `SELLER` (bên liên quan giao dịch) hoặc `ADMIN`
- **Mục tiêu:** Xem chi tiết hồ sơ tranh chấp và toàn bộ dòng bằng chứng (`DisputeEvidence`).

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** `{ id, orderId, returnRequestId, status, resolutionType, resolutionNote, order, returnRequest, evidences: [{ id, submittedById, submitterRole, note, fileIds, createdAt }] }`.  
**Bảng mã lỗi:** `401`, `403` (người dùng không liên quan đơn hàng và không phải `ADMIN`), `404`.

---

## POST /api/disputes/:id/evidences

- **Quyền:** `CUSTOMER` / `SELLER` (bên liên quan giao dịch)
- **Mục tiêu:** Nộp thêm giải trình và ảnh bằng chứng khi hồ sơ đang `OPEN` hoặc `UNDER_REVIEW`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "note": "Cửa hàng cung cấp ảnh đóng gói trước khi giao cho đơn vị vận chuyển", "fileIds": ["uuid-private-file-2"] }`  
**Response thành công (`201`):** bản ghi `DisputeEvidence` vừa tạo.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (hồ sơ đã `RESOLVED` hoặc `CLOSED`).

---

## GET /api/admin/disputes

- **Quyền:** `ADMIN`
- **Mục tiêu:** Danh sách tranh chấp toàn nền tảng theo bộ lọc.

**Query:** `page`, `limit`, `status` (`DisputeStatus?`), `search`.  
**Response thành công (`200`):** `{ items: [...], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## PATCH /api/admin/disputes/:id/status

- **Quyền:** `ADMIN`
- **Mục tiêu:** Chuyển trạng thái tiếp nhận (`OPEN → UNDER_REVIEW`, gán `assignedAdminId`) hoặc đóng hồ sơ (`RESOLVED/OPEN/UNDER_REVIEW → CLOSED`), phát thông báo `DISPUTE_UPDATED` cho `CUSTOMER` và `SELLER`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "status": "UNDER_REVIEW", "note": "Admin đã tiếp nhận hồ sơ" }`  
**Response thành công (`200`):** bản ghi `Dispute` sau cập nhật.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (bước chuyển không hợp lệ theo `DisputeStatus`).

---

## PATCH /api/admin/disputes/:id/resolve

- **Quyền:** `ADMIN`
- **Mục tiêu:** Ra quyết định cuối (`UNDER_REVIEW → RESOLVED`) kèm `resolutionType` (`FORCE_REFUND` hoặc `UPHOLD_SELLER`) và `resolutionNote`:
  - `FORCE_REFUND`: kích hoạt tạo `RefundRecord` (Stripe hoặc `COD` thủ công) và cập nhật hoàn kho nếu có trả hàng.
  - `UPHOLD_SELLER`: giữ quyết định từ chối của shop, mở lại hoặc hoàn tất chuyển đơn sang `COMPLETED` (`BR-ORDER-10`).
  - Phát thông báo `DISPUTE_UPDATED` cho `CUSTOMER` và `SELLER`.

**Params:** `id` (`UUID`)  
**Request Body:**

```json
{
  "resolutionType": "FORCE_REFUND",
  "resolutionNote": "Chấp thuận hoàn tiền cho khách hàng do lỗi đóng gói từ cửa hàng"
}
```

**Response thành công (`200`):** `{ dispute, refundRecord }` (nếu `FORCE_REFUND`).  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (tranh chấp chưa ở `UNDER_REVIEW`).
