---
status: approved
updated: 2026-12-17
route: "/seller/orders"
roles: ["SELLER"]
stories: ["US-15"]
---

# Danh sách đơn hàng cửa hàng (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/orders/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng xem danh sách các đơn hàng thuộc cửa hàng mình theo từng trạng thái `OrderStatus`, đảm bảo tuyệt đối ẩn các đơn `ONLINE_SANDBOX` chưa thanh toán (`PaymentStatus !== PAID`), đồng thời theo dõi các đơn cũ ngay cả khi shop tạm khóa `SUSPENDED`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh tab `OrderStatus` & Tìm kiếm | Lọc theo `PENDING_CONFIRMATION`, `CONFIRMED`, `PREPARING`, `SHIPPING`, `DELIVERED`, `COMPLETED`, `CANCELLED`, `DELIVERY_FAILED`, `RETURNED_TO_SELLER` | `GET /api/seller/orders` | BE tự động ẩn đơn online chưa `PAID` (`BR-ORDER-08`) |
| Bảng danh sách đơn hàng | Mã đơn, khách hàng, số món, tổng tiền `VND`, phương thức thanh toán, `PaymentStatus`, `OrderStatus`, hạn xác nhận `48h` | `GET /api/seller/orders` | Khung cuộn ngang riêng |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xem và xử lý đơn | `Eye` | Điều hướng tới `/seller/orders/[id]` | Không | `SELLER` (chủ sở hữu shop) |
| Lọc theo trạng thái | `Filter` | Gọi `GET /api/seller/orders?status=...` | `disabled` khi đang fetch | `SELLER` (chủ sở hữu shop) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển tab lọc trạng thái | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 6 dòng đơn hàng nền `surface`.
- **Rỗng:** Hiển thị icon `ClipboardList` (24px), câu *"Cửa hàng chưa có đơn hàng nào ở trạng thái này."* và nút `Xem tất cả đơn hàng` (đặt lại bộ lọc).
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu vai trò `SELLER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Đơn `PENDING_CONFIRMATION` gần hết hạn `48 giờ` | Thời gian còn lại `< 6 giờ` | Hiện nhãn cảnh báo thời hạn xác nhận để tránh tự hủy theo SLA (`BR-ORDER-12`) |

## Responsive

- **320px / 375px:** Danh sách đơn hiển thị dạng thẻ gọn (hoặc bảng cuộn ngang riêng), thanh tab cuộn ngang.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] Đơn `ONLINE_SANDBOX` đang `PaymentStatus = PENDING` không xuất hiện trong `/seller/orders`; ngay khi thành `PAID` đơn hiển thị ở `PENDING_CONFIRMATION` (`US-15`).
- [ ] Đơn `COD` tạo mới hiển thị ngay cho `SELLER` xác nhận.
- [ ] Đơn cũ đang `SHIPPING` khi shop bị `SUSPENDED` vẫn hiển thị bình thường để xử lý tiếp (`US-07`).
