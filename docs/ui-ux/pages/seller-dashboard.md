---
status: approved
updated: 2026-12-17
route: "/seller"
roles: ["SELLER"]
stories: ["US-19"]
---

# Tổng quan và báo cáo cửa hàng (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị bức tranh kinh doanh của cửa hàng thuộc `SELLER` đang đăng nhập: doanh thu (`VND`), số lượng đơn hàng theo trạng thái, danh sách sản phẩm bán chạy và cảnh báo biến thể sắp/đã hết tồn kho.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ chỉ số kinh doanh (`KPI`) | Tổng doanh thu, số đơn mới chờ xử lý, tổng đơn hoàn thành, biến thể sắp hết hàng | `GET /api/seller/reports/overview` | Chỉ thống kê dữ liệu shop của chính `SELLER` |
| Bộ lọc khoảng thời gian & Bảng sản phẩm bán chạy | Chọn 7 ngày / 30 ngày / tùy chỉnh; bảng top bán chạy và tồn kho thấp | `GET /api/seller/reports/overview` | Dùng khung cuộn ngang riêng trên mobile |
| Cảnh báo trạng thái cửa hàng | Hiện banner nếu cửa hàng đang `SUSPENDED` | `GET /api/shops/me` | Nhắc đơn cũ vẫn cần xử lý tiếp |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lọc khoảng thời gian | `Calendar` | Gọi lại `GET /api/seller/reports/overview?from=...&to=...` | `disabled` khi đang fetch | `SELLER` (chủ sở hữu shop) |
| Xử lý đơn hàng mới | `ClipboardList` | Điều hướng tới `/seller/orders` | Không | `SELLER` |
| Về trang mua sắm | `ArrowLeft` | Nút trên Topbar chuyển về `/` cho tài khoản kiêm `CUSTOMER` | Không | `SELLER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Mở ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển bộ lọc thời gian | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 4 thẻ KPI và 2 bảng thống kê trên nền `surface`.
- **Rỗng:** Khi shop mới chưa phát sinh đơn hàng nào, hiển thị *"Cửa hàng chưa có dữ liệu đơn hàng trong khoảng thời gian này."* kèm nút `Đăng sản phẩm đầu tiên` dẫn tới `/seller/products/new`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/seller`; không có vai trò `SELLER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Khoảng ngày `from` / `to` | `from <= to` | *"Ngày bắt đầu không được lớn hơn ngày kết thúc."* |

## Responsive

- **320px / 375px:** Sidebar đóng dạng ngăn kéo (`slide-panel`), thẻ KPI 1 cột (hoặc 2 cột gọn ở `375px`), bảng có khung cuộn ngang riêng.
- **768px / 1280px:** Sidebar trái `248px` (thu gọn được), 4 thẻ KPI hàng ngang và 2 cột bảng số liệu bên dưới.

## Tiêu chí nghiệm thu

- [ ] `SELLER` mở `/seller` nhận đúng doanh thu, số đơn, sản phẩm bán chạy và tồn kho thuộc cửa hàng mình (`US-19`).
- [ ] Tài khoản `CUSTOMER` thuần chưa được duyệt shop mở `/seller` bị chặn về `/403`.
- [ ] Tài khoản kiêm `CUSTOMER` và `SELLER` chuyển qua lại `/` và `/seller` không cần đăng xuất.
