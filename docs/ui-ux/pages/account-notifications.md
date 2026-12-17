---
status: approved
updated: 2026-12-17
route: "/account/notifications"
roles: ["CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-21"]
---

# Trung tâm thông báo trên chuông

- **Vị trí file:** `FE_RendVyn/src/app/(authenticated)/account/notifications/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị danh sách toàn bộ 12 loại thông báo trên chuông (`NotificationType`) dành riêng cho tài khoản đang đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`), nhận cập nhật realtime qua Socket.IO (`notification:new`), cho phép đánh dấu đã đọc từng mục hoặc tất cả và điều hướng thẳng tới đối tượng liên quan.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh bộ lọc & hành động đầu danh sách | Lọc Tất cả / Chưa đọc, hiển thị tổng chưa đọc, nút đánh dấu tất cả đã đọc | `GET /api/notifications`, `PATCH /api/notifications/read-all` | Phân trang chuẩn `data.items` |
| Danh sách thông báo | Mỗi dòng gồm tiêu đề, nội dung, thời gian (`UTC+7`), chấm chưa đọc (`primary`) và link tới đơn/shop/tranh chấp liên quan | `GET /api/notifications`, `PATCH /api/notifications/:id/read` | Lắng nghe realtime `notification:new` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Đánh dấu tất cả đã đọc | `CheckCheck` | Gọi `PATCH /api/notifications/read-all` và cập nhật bộ đếm chuông về `0` | `disabled` + loading khi gửi hoặc không còn tin chưa đọc | Đã đăng nhập (chủ sở hữu) |
| Đánh dấu đã đọc / Mở chi tiết | `Bell` | Gọi `PATCH /api/notifications/:id/read` nếu chưa đọc rồi chuyển trang đích | Không | Đã đăng nhập (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Cập nhật trạng thái đọc / thêm thông báo mới từ Socket.IO | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 6 dòng thông báo nền `surface`.
- **Rỗng:** Hiển thị icon `BellOff` (24px), câu *"Bạn chưa có thông báo nào."* và nút `Khám phá sản phẩm` (hoặc `Về bảng điều khiển` nếu là `ADMIN`).
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/notifications`; gọi API đánh dấu thông báo người khác bị BE chặn `403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Thông báo không thuộc chủ sở hữu | BE trả `403` | Toast lỗi quyền sở hữu |
| Nhận sự kiện Socket.IO `notification:new` | Chỉ nhận từ room `user:<userId>` | Tăng badge chuông và đẩy lên đầu danh sách không cần F5 |

## Responsive

- **320px / 375px:** Danh sách 1 cột tràn ngang khung padding `16px`, hiển thị thanh điều hướng dưới (trừ `ADMIN`).
- **768px / 1280px:** Căn trong container tối đa `960px` (thuộc khung `1280px`) để dễ đọc.

## Tiêu chí nghiệm thu

- [ ] Mở `/account/notifications` hiển thị đúng danh sách thông báo của tài khoản đang đăng nhập (`US-21`).
- [ ] Bấm vào thông báo chưa đọc gọi `PATCH /api/notifications/:id/read` (`200`), chấm chưa đọc biến mất và giảm số đếm chuông.
- [ ] Thao tác thêm giỏ hàng hay tiến trình tái dựng phòng 3D không xuất hiện bản ghi tại danh sách này (`BR-NOTIF-02`).
