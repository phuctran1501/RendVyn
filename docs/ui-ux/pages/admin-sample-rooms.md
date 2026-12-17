---
status: approved
updated: 2026-12-17
route: "/admin/sample-rooms"
roles: ["ADMIN"]
stories: ["US-09"]
---

# Quản lý không gian 3D mẫu công khai (`ADMIN` — `P1`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/sample-rooms/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên tạo, chỉnh sửa và xóa các không gian 3D mẫu công khai (gắn sẵn phòng, phong cách và sản phẩm thật đang bán `ACTIVE` trên sàn) để hiển thị tại `/` và `/sample-rooms`. *(Triển khai ở Giai đoạn 2 `P1`; cấu hình scene chi tiết đồng bộ sau khi chốt ADR thư viện 3D.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách không gian 3D mẫu | Tên phòng mẫu, phong cách, kích thước, số sản phẩm thật liên kết, ảnh đại diện, trạng thái hiển thị | `GET /api/sample-rooms` | Hiển thị cho `GUEST` tại `/sample-rooms` |
| Hộp thoại Tạo / Sửa phòng mẫu | Nhập thông tin phòng, tải ảnh tĩnh xem trước, gắn cấu hình không gian & danh sách `ProductVariant` thật | `POST /api/admin/sample-rooms`, `GET /api/products`, `POST /api/storage/public-images` | Lưu ý chỉ gắn sản phẩm `ACTIVE` thật; dùng cùng endpoint CRUD `/api/admin/sample-rooms` theo `api-spec.md` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tạo phòng mẫu mới | `Plus` | Mở form tạo không gian mẫu, gọi `POST /api/admin/sample-rooms` | `disabled` + loading khi gửi | `ADMIN` |
| Chỉnh sửa phòng mẫu | `Pencil` | Mở form chỉnh sửa (`PATCH /api/admin/sample-rooms/:id`) | `disabled` + loading khi lưu | `ADMIN` |
| Xóa phòng mẫu | `Trash2` | Hộp thoại xác nhận, gọi `DELETE /api/admin/sample-rooms/:id` | `disabled` + loading khi xóa | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại tạo/sửa/xóa phòng mẫu | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 3 dòng phòng 3D mẫu nền `surface`.
- **Rỗng:** Hiển thị icon `Box` (24px), câu *"Chưa có không gian 3D mẫu nào được tạo."* và nút `Tạo không gian mẫu đầu tiên`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Tên, kích thước phòng & ảnh tĩnh | Kích thước `> 0`, ảnh công khai `<= 5 MB` | *"Vui lòng nhập đầy đủ tên, kích thước hợp lệ và ảnh đại diện phòng mẫu."* |
| Sản phẩm gắn vào phòng mẫu | Phải là biến thể `ACTIVE` có thật trên nền tảng | Không cho gắn sản phẩm không tồn tại hoặc `DISCONTINUED` |

## Responsive

- **320px / 375px:** Danh sách thẻ phòng mẫu 1 cột, sidebar mở dạng ngăn kéo.
- **768px / 1280px:** Sidebar trái `248px`, bảng quản lý đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` tạo phòng 3D mẫu thành công và phòng mẫu hiển thị công khai tại `/sample-rooms` cho `GUEST` (`US-09` kịch bản `P1`).
- [ ] Chỉ `ADMIN` được phép tạo/sửa/xóa phòng mẫu công khai (`rbac-matrix.md`); `CUSTOMER`/`SELLER` truy cập bị chặn `403`.
