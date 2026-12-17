---
status: approved
updated: 2026-12-17
route: "/rooms/[id]/confirm"
roles: ["CUSTOMER"]
stories: ["US-01", "US-03", "US-05"]
---

# Theo dõi tái dựng và xác nhận kích thước 3D (`P2`)

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/rooms/[id]/confirm/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách hàng theo dõi tiến trình tái dựng 3D từ khung hình `IMAGE_UPLOAD` / `GUIDED_SCAN` theo thời gian thực qua Socket.IO (`room:reconstruction-progress`, không tạo bản ghi chuông), xử lý khi thiếu góc nhìn (`NEEDS_MORE_INPUT`) hoặc thất bại (`FAILED`), và bắt buộc xác nhận/nhập kích thước tham chiếu thực tế trước khi chuyển sang `CONFIRMED`. *(Thuộc Giai đoạn 3 `P2`; trình xem 3D dùng chung renderer sẽ chốt ở ADR thư viện 3D.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh trạng thái xử lý realtime | Hiển thị `RoomSpaceStatus` hiện tại, cập nhật tức thì qua Socket.IO `room:reconstruction-progress` | `GET /api/rooms/:id` | Không tạo notification chuông (`BR-NOTIF-02`) |
| Hướng dẫn quét / tải ảnh bổ sung | Hiện khi `NEEDS_MORE_INPUT` để khách quét hoặc tải thêm góc thiếu | `POST /api/rooms/:id/scan-images`, `POST /api/rooms/:id/reconstruct` | Vẫn chặn tuyệt đối video |
| Khung xem mô hình sơ bộ & Form xác nhận kích thước | Hiện khi `PENDING_CONFIRMATION`: điều chỉnh dài/rộng/cao, nhập kích thước tham chiếu bắt buộc nếu AI không đo được | `PATCH /api/rooms/:id/confirm` | Chuyển `CONFIRMED` và kích hoạt dọn ảnh tạm (`PURGED`) |
| Khối xử lý khi thất bại (`FAILED`) | Cho phép bấm thử lại tái dựng, quay lại quét ảnh hoặc chuyển sang nhập thủ công `MANUAL_BUILDER` | `POST /api/rooms/:id/reconstruct`, `PATCH /api/rooms/:id` | Theo `BR-ROOM-05` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xác nhận kích thước & Lưu phòng | `CheckCircle2` | Gọi `PATCH /api/rooms/:id/confirm`, chuyển `CONFIRMED` và mở `/rooms/[id]` | Chỉ hiện khi `PENDING_CONFIRMATION`; `disabled` + loading khi gửi hoặc thiếu kích thước tham chiếu | `CUSTOMER` (chủ sở hữu) |
| Thử lại tái dựng | `RotateCcw` | Gọi `POST /api/rooms/:id/reconstruct` khi trạng thái đang `FAILED` | `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| Chuyển sang nhập thủ công | `Ruler` | Gọi `PATCH /api/rooms/:id` đổi phương thức sang `MANUAL_BUILDER` | `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển bước trạng thái `PROCESSING` → `PENDING_CONFIRMATION` / `FAILED` | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton khung xem trước mô hình và form kích thước tham chiếu trên nền `surface`.
- **Rỗng:** Không áp dụng.
- **Lỗi:** Nếu `FAILED` hiển thị lý do lỗi và 3 lựa chọn (`Thử lại`, `Quét/tải lại`, `Chuyển thủ công`); lỗi mạng hiển thị nút `Thử lại`.
- **Không đủ quyền:** Truy cập phòng của người khác bị BE trả `403` và chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Thiếu kích thước tham chiếu khi `PENDING_CONFIRMATION` | AI chưa ước lượng được kích thước thực | Bắt buộc nhập ít nhất 1 kích thước tham chiếu (`> 0`), bấm xác nhận khi thiếu trả `400` (`US-03`) |
| Kiểm tra tương thích khi chưa `CONFIRMED` | Chuyển sớm sang Studio kiểm tra | BE chặn `409` yêu cầu hoàn tất bước xác nhận (`BR-AI-04`) |

## Responsive

- **320px / 375px:** Khung xem trước và form xác nhận xếp 1 cột, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Bố cục 2 cột trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Tiến trình `PROCESSING → PENDING_CONFIRMATION` cập nhật qua `room:reconstruction-progress` mà không sinh bản ghi trong `/account/notifications` (`US-01`, `US-21`).
- [ ] Ở `PENDING_CONFIRMATION` chưa có kích thước tham chiếu, bấm xác nhận bị từ chối `400` và yêu cầu nhập kích thước (`US-03`).
- [ ] Xác nhận hoàn tất chuyển sang `CONFIRMED`, ảnh tạm đầu vào chuyển `PURGED` (`US-03`).
- [ ] Ở `FAILED`, bấm `Thử lại` chuyển trạng thái về `PROCESSING` (`US-03`).
