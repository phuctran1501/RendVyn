---
status: approved
updated: 2026-12-17
route: "/seller/products"
roles: ["SELLER"]
stories: ["US-08"]
---

# Danh sách sản phẩm của cửa hàng (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/products/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Giúp nhà bán hàng xem, tìm kiếm và lọc toàn bộ sản phẩm thuộc cửa hàng mình ở mọi trạng thái (`PENDING_REVIEW`, `ACTIVE`, `REJECTED`, `INACTIVE`, `DISCONTINUED`), theo dõi tồn kho tổng hợp và mở nhanh trang tạo hoặc chỉnh sửa sản phẩm.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh tìm kiếm & lọc `ProductStatus` | Tìm theo tên/SKU, lọc theo trạng thái sản phẩm | `GET /api/seller/products` | Chỉ trả sản phẩm thuộc shop của `SELLER` |
| Bảng danh sách sản phẩm | Hiển thị ảnh, tên, danh mục, giá biến thể, tổng `availableStock` (hiện nhãn hết hàng động nếu `= 0`), huy hiệu `ProductStatus` | `GET /api/seller/products` | Phân trang `data.items` + cuộn ngang riêng |
| Thao tác nhanh trên dòng | Mở sửa chi tiết hoặc ẩn/ngừng bán sản phẩm | `DELETE /api/seller/products/:id` | Yêu cầu xác nhận trước khi ẩn/ngừng bán |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Thêm sản phẩm mới | `Plus` | Điều hướng tới `/seller/products/new` | `disabled` nếu shop đang `SUSPENDED` | `SELLER` (shop `APPROVED`) |
| Sửa / Quản lý biến thể | `Pencil` | Điều hướng tới `/seller/products/[id]` | Không | `SELLER` (chủ sở hữu) |
| Ẩn / Ngừng bán | `EyeOff` | Hộp thoại xác nhận chọn `INACTIVE` hoặc `DISCONTINUED`, gọi `DELETE /api/seller/products/:id` | `disabled` + loading khi gửi hoặc shop `SUSPENDED` | `SELLER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại xác nhận ẩn/ngừng bán & chuyển bộ lọc | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 6 dòng sản phẩm trên nền `surface`.
- **Rỗng:** Hiển thị icon `PackagePlus` (24px), câu *"Cửa hàng chưa có sản phẩm nào."* và nút `Đăng sản phẩm đầu tiên` tới `/seller/products/new`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `SELLER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Shop đang `SUSPENDED` | Không cho đăng mới hay ẩn/sửa | Hiện banner cảnh báo shop bị tạm khóa và khóa nút `Thêm sản phẩm mới` (`US-07`) |

## Responsive

- **320px / 375px:** Chuyển thành danh sách thẻ sản phẩm gọn (hoặc bảng có khung cuộn ngang riêng), thanh tìm kiếm/lọc xếp dọc.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột rõ ràng.

## Tiêu chí nghiệm thu

- [ ] `SELLER` xem được cả sản phẩm `PENDING_REVIEW`, `REJECTED` và `ACTIVE` của chính shop mình (`US-08`).
- [ ] Biến thể có tổng `availableStock === 0` hiển thị nhãn hết hàng suy ra động, không tách trạng thái trong `ProductStatus` (`BR-CATALOG-07`).
- [ ] Khi shop `SUSPENDED`, nút `Thêm sản phẩm mới` bị khóa (`disabled`).
