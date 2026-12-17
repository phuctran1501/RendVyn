---
status: approved
updated: 2026-12-17
route: "/rooms"
roles: ["CUSTOMER"]
stories: ["US-01", "US-02", "US-05", "US-20"]
---

# Danh sách không gian sống 3D riêng tư (`P1`)

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/rooms/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị toàn bộ không gian sống 3D riêng tư của khách hàng (`CUSTOMER`), trạng thái hiện tại (`RoomSpaceStatus`), phương thức tạo (`MANUAL_BUILDER` ở `P1`; `IMAGE_UPLOAD` và `GUIDED_SCAN` ở `P2`), lối vào Studio 3D hoặc màn hình xác nhận kích thước, và cho phép xóa không gian cùng dữ liệu liên quan.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Lưới thẻ không gian sống | Tên phòng, phương thức tạo, kích thước (`D×R×C`), số phương án thiết kế đã lưu, huy hiệu `RoomSpaceStatus`, nhãn "Riêng tư" | `GET /api/rooms` | Không bao giờ công khai trong MVP |
| Hành động trên từng phòng | Mở `/rooms/[id]` (khi `CONFIRMED`), mở `/rooms/[id]/confirm` (khi `PROCESSING`/`PENDING_CONFIRMATION`/`FAILED`/`NEEDS_MORE_INPUT`), hoặc xóa phòng | `DELETE /api/rooms/:id` | Xóa chuyển sang `DELETED` & xóa ảnh tạm `PURGED` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tạo phòng 3D mới | `Plus` | Điều hướng tới `/rooms/new` | Không | `CUSTOMER` |
| Mở Studio 3D / Tiếp tục xử lý | `Box` | Điều hướng tới `/rooms/[id]` (nếu `CONFIRMED`) hoặc `/rooms/[id]/confirm` | Không | `CUSTOMER` (chủ sở hữu) |
| Xóa không gian sống | `Trash2` | Hộp thoại xác nhận rõ hậu quả xóa vĩnh viễn ảnh quét/thiết kế, gọi `DELETE /api/rooms/:id` | `disabled` + loading khi đang xóa | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Thẻ phòng 3D khi hover | `lift` |
| Hộp thoại xác nhận xóa phòng | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton lưới 3 thẻ phòng 3D nền `surface`.
- **Rỗng:** Hiển thị icon `Layers` (24px), câu *"Bạn chưa tạo không gian sống 3D nào. Hãy tạo căn phòng đầu tiên để đặt thử nội thất."* và nút `Tạo phòng 3D ngay` dẫn tới `/rooms/new`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/rooms`; thiếu vai trò `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Xóa không gian sống | Bắt buộc xác nhận trong hộp thoại | Toast *"Đã xóa không gian sống và toàn bộ dữ liệu liên quan."* |
| Truy cập phòng người khác | BE trả `403` | Chuyển `/403` (`US-05`) |

## Responsive

- **320px / 375px:** Danh sách thẻ phòng 1 cột, hiển thị thanh điều hướng dưới (mục `Phòng 3D`).
- **768px / 1280px:** Lưới 2–3 cột trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Khách hàng xem được danh sách phòng riêng tư của mình, bấm `Xóa` gọi `DELETE /api/rooms/:id` làm phòng & dữ liệu biến mất khỏi danh sách (`US-05`).
- [ ] Người dùng khác không thể truy cập danh sách hoặc chi tiết phòng của chủ sở hữu (`401`/`403`).
