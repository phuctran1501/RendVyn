---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `rooms`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-ROOM-01`..`05`, `BR-AI-01`..`06`, `BR-DATA-01`..`04`, `BR-SPATIAL-01`..`06`, story `US-01`..`05`, `US-09`, `US-10`, `US-20` và bảng `RoomSpace`, `ScanImage`, `RoomDesign`, `RoomDesignItem`, `SampleRoomSpace` trong [database-design.md](../../database/database-design.md). Toàn bộ không gian của `CUSTOMER` luôn riêng tư trong MVP; cấm tuyệt đối video ở mọi endpoint.

---

## GET /api/sample-rooms

- **Quyền:** Công khai (`GUEST`+) *(Phase 2 `P1`)*
- **Mục tiêu:** Danh sách không gian 3D mẫu đang `isActive = true` cho `GUEST` và người dùng trải nghiệm.

**Query:** `page`, `limit`.  
**Response thành công (`200`):** `{ items: [{ id, name, lengthCm, widthCm, heightCm, presetLayoutJson, isActive }], pagination }`.

---

## GET /api/admin/sample-rooms

- **Quyền:** `ADMIN` *(Phase 2 `P1`)*
- **Mục tiêu:** Lấy danh sách không gian 3D mẫu trong khu quản trị (kèm `isActive = false`).

**Query:** `page`, `limit`.  
**Response thành công (`200`):** `{ items: [SampleRoomSpace], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/admin/sample-rooms

- **Quyền:** `ADMIN` *(Phase 2 `P1`)*
- **Mục tiêu:** Tạo không gian 3D mẫu công khai gắn biến thể sản phẩm `ACTIVE` thật.

**Request Body:** `{ "name": "Phòng ngủ tối giản 15m2", "lengthCm": 400, "widthCm": 375, "heightCm": 280, "presetLayoutJson": { ... }, "isActive": true }`  
**Response thành công (`201`):** bản ghi `SampleRoomSpace` vừa tạo.  
**Bảng mã lỗi:** `400`, `401`, `403`.

---

## PATCH /api/admin/sample-rooms/:id

- **Quyền:** `ADMIN` *(Phase 2 `P1`)*
- **Params:** `id` (`UUID`)
- **Request Body:** các trường tùy chọn của `SampleRoomSpace` (`name`, `lengthCm`, `widthCm`, `heightCm`, `presetLayoutJson`, `isActive`).  
**Response thành công (`200`):** bản ghi `SampleRoomSpace` sau cập nhật.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`.

---

## DELETE /api/admin/sample-rooms/:id

- **Quyền:** `ADMIN` *(Phase 2 `P1`)*
- **Params:** `id` (`UUID`)
- **Response thành công (`200`):** `{ "success": true, "message": "Đã xóa không gian 3D mẫu", "data": null }`.  
**Bảng mã lỗi:** `401`, `403`, `404`.

---

## GET /api/rooms

- **Quyền:** `CUSTOMER` (chủ sở hữu `ownerId === currentUser.id`)
- **Mục tiêu:** Danh sách không gian sống 3D riêng tư của bản thân (ẩn các phòng đã `DELETED`).

**Query:** `page`, `limit`, `status` (`RoomSpaceStatus?`).  
**Response thành công (`200`):** `{ items: [{ id, name, creationMethod, status, lengthCm, widthCm, heightCm, designCount, confirmedAt, updatedAt }], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/rooms

- **Quyền:** `CUSTOMER`
- **Mục tiêu:** Khởi tạo không gian sống mới với 1 trong 3 phương thức (`MANUAL_BUILDER`, `IMAGE_UPLOAD`, `GUIDED_SCAN`).
  - Nếu `MANUAL_BUILDER` kèm đủ `lengthCm > 0`, `widthCm > 0`, `heightCm > 0`: tạo thẳng ở trạng thái `CONFIRMED` và đặt `confirmedAt = now()` (`US-20`, không phụ thuộc AI).
  - Nếu `IMAGE_UPLOAD` hoặc `GUIDED_SCAN` (`P2`): tạo ở trạng thái `DRAFT` / `CAPTURING`.

**Request Body:**

```json
{
  "name": "Phòng ngủ chính",
  "creationMethod": "MANUAL_BUILDER",
  "lengthCm": 420,
  "widthCm": 360,
  "heightCm": 290,
  "structureJson": { "doors": [], "windows": [] }
}
```

**Response thành công (`201`):** bản ghi `RoomSpace` vừa tạo kèm `designs` mặc định nếu `CONFIRMED`.  
**Bảng mã lỗi:** `400` (`MANUAL_BUILDER` có kích thước `<= 0` hoặc thiếu tên), `401`, `403`.

---

## GET /api/rooms/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu `roomSpace.ownerId === currentUser.id`)
- **Mục tiêu:** Chi tiết không gian 3D, kích thước, kết cấu và toàn bộ phương án thiết kế (`RoomDesign` + `RoomDesignItem`). Kèm đối chiếu động giá hiện hành và tồn kho từng món `TO_BUY` (`BR-SPATIAL-03`: gắn cờ `isOutOfStock`, `isPriceChanged`, `isDiscontinued`).

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** `{ id, name, creationMethod, status, lengthCm, widthCm, heightCm, structureJson, roomModel3dUrl, confirmedAt, designs: [{ id, name, budgetVnd, stylePreference, generatedByAi, totalToBuyVnd, items: [...] }] }`.  
**Bảng mã lỗi:** `401`, `403` (phòng của người khác — `US-05`), `404` (hoặc đã `DELETED`).

---

## PATCH /api/rooms/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Cập nhật tên, cấu trúc, chuyển phương thức từ `FAILED`/`CAPTURING`/`NEEDS_MORE_INPUT` sang `MANUAL_BUILDER` (`BR-ROOM-04`, `BR-ROOM-05`), hoặc mở lại chỉnh sửa kích thước.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "name": "...", "creationMethod": "MANUAL_BUILDER", "lengthCm": 400, "widthCm": 350, "heightCm": 280, "structureJson": { ... } }`  
**Response thành công (`200`):** bản ghi `RoomSpace` mới.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`.

---

## POST /api/rooms/:id/scan-images

- **Quyền:** `CUSTOMER` (chủ sở hữu) *(Phase 3 `P2`)*
- **Mục tiêu:** Nhận các khung hình ảnh đã chọn từ `GUIDED_SCAN` hoặc `IMAGE_UPLOAD` (`multipart/form-data`, field `images`, tối đa `20` ảnh/lượt, mỗi ảnh `<= 5 MB`, `JPEG`/`PNG`/`WebP`). **Từ chối ngay `400` mọi file `video/*`** (`BR-DATA-01`). Lưu tạm `ScanImage` (`STORED_TEMPORARILY`, `expiresAt = now + 24h`) hoặc loại bỏ nếu không đạt chất lượng (`REJECTED_QUALITY`).

**Params:** `id` (`UUID`)  
**Response thành công (`201`):** `{ roomStatus: "CAPTURING", acceptedCount: 12, rejectedCount: 2, needsMoreInputHint: null }`.  
**Bảng mã lỗi:** `400` (chọn file video hoặc sai định dạng), `401`, `403`, `404`, `413` (ảnh quá dung lượng).

---

## POST /api/rooms/:id/reconstruct

- **Quyền:** `CUSTOMER` (chủ sở hữu) *(Phase 3 `P2`)*
- **Mục tiêu:** Kích hoạt tái dựng mô hình 3D từ `ScanImage` đang `STORED_TEMPORARILY`, hoặc thử lại khi đang `FAILED` (`US-03`). Chuyển `RoomSpace` sang `PROCESSING` và đẩy tiến trình qua Socket.IO `room:reconstruction-progress` (không tạo thông báo chuông).

**Params:** `id` (`UUID`)  
**Response thành công (`202` / `200`):** `{ "id": "uuid-room", "status": "PROCESSING" }`.  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (không đủ khung hình tạm hoặc sai trạng thái).

---

## PATCH /api/rooms/:id/confirm

- **Quyền:** `CUSTOMER` (chủ sở hữu) *(Phase 3 `P2`)*
- **Mục tiêu:** Xác nhận hoặc điều chỉnh kích thước thực tế (`lengthCm`, `widthCm`, `heightCm` bắt buộc `> 0`) và `structureJson` cho phòng đang `PENDING_CONFIRMATION`, chuyển sang `CONFIRMED`, đồng thời kích hoạt xóa ảnh đầu vào tạm sang `PURGED` (`BR-DATA-02`).

**Params:** `id` (`UUID`)  
**Request Body:** `{ "lengthCm": 420, "widthCm": 360, "heightCm": 290, "structureJson": { ... } }`  
**Response thành công (`200`):** bản ghi `RoomSpace` với `status: "CONFIRMED"`, `confirmedAt`.  
**Bảng mã lỗi:** `400` (thiếu kích thước tham chiếu `<= 0` — `US-03`), `401`, `403`, `404`, `409` (phòng chưa ở `PENDING_CONFIRMATION`).

---

## DELETE /api/rooms/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Xóa không gian sống của bản thân (`DELETED`) và đánh dấu/xóa toàn bộ `ScanImage` liên quan sang `PURGED` (`BR-DATA-04`).

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** `{ "success": true, "message": "Đã xóa không gian sống 3D", "data": null }`  
**Bảng mã lỗi:** `401`, `403` (`US-05`), `404`.

---

## POST /api/rooms/:id/designs

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Tạo phương án thiết kế mới (`RoomDesign`) trên cùng một căn phòng để lưu và so sánh (`BR-SPATIAL-06`).

**Params:** `id` (`UUID`)  
**Request Body:** `{ "name": "Phương án Tối giản 2", "budgetVnd": 15000000, "stylePreference": "Tối giản" }`  
**Response thành công (`201`):** bản ghi `RoomDesign` vừa tạo.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`.

---

## PATCH /api/rooms/:id/designs/:designId

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Cập nhật danh sách nội thất `OWNED` và `TO_BUY`, vị trí/góc xoay trong `RoomDesign`, chạy kiểm tra vượt kích thước phòng và va chạm giữa các vật thể (`BR-AI-04`, `BR-SPATIAL-01`). **Chặn `409` (`ROOM_NOT_CONFIRMED`) nếu `RoomSpace.status !== CONFIRMED`.**

**Params:** `id` (`UUID`), `designId` (`UUID`)  
**Request Body:**

```json
{
  "name": "Phương án Tối giản 2",
  "items": [
    {
      "ownership": "OWNED",
      "variantId": null,
      "label": "Tủ quần áo hiện có",
      "widthCm": 160,
      "depthCm": 60,
      "heightCm": 210,
      "positionJson": { "x": 0, "y": 0, "z": 0, "rotationY": 0 }
    },
    {
      "ownership": "TO_BUY",
      "variantId": "uuid-variant",
      "label": "Giường gỗ sồi 1m6",
      "widthCm": 168,
      "depthCm": 210,
      "heightCm": 95,
      "positionJson": { "x": 180, "y": 0, "z": 40, "rotationY": 90 }
    }
  ]
}
```

**Response thành công (`200`):** `{ design, totalToBuyVnd, compatibility: { isValid: true, overflowWarnings: [], collisionWarnings: [] } }`.  
**Bảng mã lỗi:** `400` (`TO_BUY` thiếu `variantId` hoặc `OWNED` kích thước `<= 0`), `401`, `403`, `404` (`variantId` không tồn tại), `409` (`ROOM_NOT_CONFIRMED` — `US-04`).

---

## DELETE /api/rooms/:id/designs/:designId

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Xóa một phương án thiết kế thuộc phòng của bản thân.

**Params:** `id` (`UUID`), `designId` (`UUID`)  
**Response thành công (`200`):** `{ "success": true, "message": "Đã xóa phương án thiết kế", "data": null }`  
**Bảng mã lỗi:** `401`, `403`, `404`.

---

## POST /api/rooms/:id/designs/ai-suggest

- **Quyền:** `CUSTOMER` (chủ sở hữu) *(Phase 2 `P1`)*
- **Mục tiêu:** Gửi thông số phòng `CONFIRMED`, đồ `OWNED` hiện có, ngân sách `budgetVnd` và phong cách sang `AiModule` để gợi ý bố trí sản phẩm hoặc đề xuất sản phẩm thay thế khi món cũ hết hàng/đổi giá (`BR-AI-06`, `BR-SPATIAL-04`). BE **bắt buộc đối chiếu lại 100% ID sản phẩm AI trả về với CSDL `Product` đang `ACTIVE`** trước khi trả cho FE. Nếu AI lỗi/timeout trả fallback rõ (`errorCode: AI_FALLBACK_USED`) mà không làm hỏng phòng hiện tại (`BR-AI-05`).

**Params:** `id` (`UUID`)  
**Request Body:**

```json
{
  "designId": "uuid-design",
  "budgetVnd": 15000000,
  "stylePreference": "Tối giản",
  "mode": "FULL_LAYOUT"
}
```

(`mode`: `FULL_LAYOUT` hoặc `REPLACE_ITEM` kèm `targetItemId`.)

**Response thành công (`200`):** `{ suggestedItems: [{ variantId, productName, priceVnd, dimensionsCm, positionJson, reason }], totalToBuyVnd, withinBudget: true }`.  
**Bảng mã lỗi:** `400` (`budgetVnd <= 0`), `401`, `403`, `404`, `409` (`ROOM_NOT_CONFIRMED`), `429` (throttler AI), `503` (`AI_FALLBACK_USED` — dịch vụ AI tạm không khả dụng).
