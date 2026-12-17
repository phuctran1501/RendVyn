---
status: approved
updated: 2026-12-17
route: "/admin/catalog"
roles: ["ADMIN"]
stories: ["US-08"]
---

# Quản lý danh mục và thương hiệu nền tảng (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/catalog/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên tạo, chỉnh sửa và xóa/ẩn danh mục sản phẩm (phân cấp danh mục cha/con) và thương hiệu dùng chung toàn nền tảng (`BR-CATALOG-01`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Tab 1: Danh mục sản phẩm | Xem cây danh mục, tạo mới, sửa tên/slug/danh mục cha/ảnh, xóa danh mục chưa phát sinh sản phẩm | `GET /api/categories`, `POST /api/admin/categories`, `PATCH /api/admin/categories/:id`, `DELETE /api/admin/categories/:id` | Dùng chung với mọi cửa hàng |
| Tab 2: Thương hiệu | Xem, tạo, sửa, xóa thương hiệu | `GET /api/brands`, `POST /api/admin/brands`, `PATCH /api/admin/brands/:id`, `DELETE /api/admin/brands/:id` | |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Thêm danh mục / thương hiệu | `Plus` | Mở modal tạo mới (`POST /api/admin/categories` hoặc `brands`) | `disabled` + loading khi lưu | `ADMIN` |
| Sửa | `Pencil` | Mở modal cập nhật (`PATCH /api/admin/categories/:id` hoặc `PATCH /api/admin/brands/:id`) | `disabled` + loading khi lưu | `ADMIN` |
| Xóa | `Trash2` | Hộp thoại xác nhận rồi gọi `DELETE /api/admin/categories/:id` hoặc `DELETE /api/admin/brands/:id` | `disabled` + loading khi xóa | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển tab & modal tạo/sửa/xóa | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng danh mục/thương hiệu nền `surface`.
- **Rỗng:** Hiển thị icon `FolderTree` (24px), câu *"Chưa có danh mục hoặc thương hiệu nào."* và nút `Tạo mới ngay`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend (ví dụ `409` khi xóa danh mục đang có sản phẩm liên kết) và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Tên danh mục / thương hiệu | `2`–`80` ký tự, trùng slug trả `409` | *"Tên không hợp lệ hoặc đã tồn tại."* |
| Xóa danh mục/thương hiệu đang có sản phẩm | BE trả `409` | *"Không thể xóa vì đang có sản phẩm thuộc mục này."* |

## Responsive

- **320px / 375px:** Tab chuyển gọn, bảng chuyển dạng thẻ 1 cột hoặc cuộn ngang riêng.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` tạo danh mục mới và thương hiệu mới thành công (`201`), hiển thị ở bộ lọc `/products` và form `/seller/products/new` (`US-08`).
- [ ] `SELLER` hoặc `CUSTOMER` cố gọi endpoint quản trị danh mục bị chặn `403`.
