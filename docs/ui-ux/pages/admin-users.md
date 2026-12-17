---
status: approved
updated: 2026-12-17
route: "/admin/users"
roles: ["ADMIN"]
stories: ["US-06"]
---

# Quản lý tài khoản người dùng (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/users/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên (`ADMIN`) tìm kiếm, lọc người dùng theo vai trò và `UserStatus` (`ACTIVE`, `LOCKED`), đồng thời khóa hoặc mở khóa tài khoản vi phạm (tự động thu hồi Refresh Token và ngắt kết nối Socket.IO ngay lập tức).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh tìm kiếm & lọc vai trò/trạng thái | Tìm theo email/họ tên, lọc `UserStatus`, vai trò | `GET /api/admin/users` | Phân trang `data.items` |
| Bảng tài khoản người dùng | Họ tên, email, các vai trò (`CUSTOMER`, `SELLER`, `ADMIN`), huy hiệu `UserStatus`, ngày tạo (`UTC+7`) | `GET /api/admin/users`, `PATCH /api/admin/users/:id/status` | Khung cuộn ngang riêng |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Khóa tài khoản (`LOCKED`) | `Lock` | Hộp thoại xác nhận lý do khóa, gọi `PATCH /api/admin/users/:id/status` | Chỉ hiện khi đang `ACTIVE` và không phải chính `ADMIN` hiện tại; `disabled` + loading | `ADMIN` |
| Mở khóa tài khoản (`ACTIVE`) | `Unlock` | Hộp thoại xác nhận, gọi `PATCH /api/admin/users/:id/status` | Chỉ hiện khi đang `LOCKED`; `disabled` + loading | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại xác nhận khóa/mở khóa | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 6 dòng người dùng nền `surface`.
- **Rỗng:** Hiển thị icon `Users` (24px), câu *"Không tìm thấy tài khoản nào khớp bộ lọc."* và nút `Xóa bộ lọc`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Tự khóa tài khoản `ADMIN` đang đăng nhập | Chặn ở FE và BE trả `400`/`409` | *"Không thể tự khóa tài khoản đang sử dụng."* |
| Khi khóa `LOCKED` thành công | Cập nhật `UserStatus` | Toast *"Đã khóa tài khoản và thu hồi mọi phiên đăng nhập."* |

## Responsive

- **320px / 375px:** Hiển thị thẻ tài khoản 1 cột (hoặc bảng cuộn ngang riêng), bộ lọc xếp dọc.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` khóa tài khoản `CUSTOMER` sang `LOCKED` (`US-06`); tài khoản đó thử đăng nhập hoặc gọi API nhận `403`.
- [ ] `ADMIN` mở khóa lại sang `ACTIVE`, tài khoản đó đăng nhập lại bình thường (`US-06`).
