---
status: approved
updated: 2026-12-17
route: "/admin/orders"
roles: ["ADMIN"]
stories: ["US-12", "US-15"]
---

# Giám sát đơn hàng và phí vận chuyển khu vực (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/orders/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên giám sát toàn bộ đơn hàng trên nền tảng theo `OrderStatus` / cửa hàng / thời gian (`BR-REPORT-02`) và cấu hình bảng mức phí vận chuyển theo khu vực (`ShippingZoneRate`, dùng cho `BR-ORDER-07`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Tab 1: Đơn hàng toàn nền tảng | Lọc theo mã đơn, cửa hàng, `OrderStatus`, `PaymentStatus`; xem tóm tắt đơn và log sự kiện | `GET /api/admin/orders` | Phân trang `data.items`, quyền chỉ đọc |
| Tab 2: Biểu phí vận chuyển khu vực (`ShippingZoneRate`) | Xem danh sách khu vực (nội thành, ngoại thành, liên tỉnh/vùng) và sửa mức phí chuẩn (`VND`) | `GET /api/admin/shipping-rates`, `PATCH /api/admin/shipping-rates/:id` | Áp dụng cho các đơn checkout mới |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lọc đơn hàng | `Filter` | Gọi lại `GET /api/admin/orders` với bộ lọc | `disabled` khi đang fetch | `ADMIN` |
| Cập nhật phí vận chuyển khu vực | `Truck` | Mở modal sửa `fee` (`VND`), gọi `PATCH /api/admin/shipping-rates/:id` | `disabled` + loading khi lưu | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển tab & modal sửa phí ship | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng đơn hàng / biểu phí vận chuyển nền `surface`.
- **Rỗng:** Hiển thị icon `Package` (24px), câu *"Không có đơn hàng nào khớp bộ lọc."* và nút `Xóa bộ lọc`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Mức phí vận chuyển khu vực (`fee`) | Số nguyên `>= 0` (`VND`) | *"Phí vận chuyển phải là số nguyên không âm."* |

## Responsive

- **320px / 375px:** Tab cuộn ngang gọn, bảng đơn hàng có khung cuộn ngang riêng hoặc chuyển dạng thẻ 1 cột.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` xem được danh sách đơn hàng toàn sàn của mọi cửa hàng (`US-15`, `BR-REPORT-02`).
- [ ] `ADMIN` sửa mức phí `ShippingZoneRate` thành công và lượt tính thử ở `/checkout` dùng mức phí mới (`US-12`).
