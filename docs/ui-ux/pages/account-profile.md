---
status: approved
updated: 2026-12-17
route: "/account"
roles: ["CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-06"]
---

# Hồ sơ tài khoản và bảo mật

- **Vị trí file:** `FE_RendVyn/src/app/(authenticated)/account/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép mọi tài khoản đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) xem và cập nhật thông tin cá nhân, kiểm tra danh sách vai trò đang sở hữu và điều hướng nhanh sang kênh tương ứng (`Kênh nhà bán hàng` nếu là `SELLER`, `Quản trị` nếu là `ADMIN`) hoặc đăng xuất.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ tổng quan vai trò & lối tắt | Hiển thị tên, email, huy hiệu vai trò (`CUSTOMER`/`SELLER`/`ADMIN`), nút vào `/seller` hoặc `/admin` nếu có quyền | `GET /api/users/me` | Nằm trong vùng dùng chung `(authenticated)` |
| Form cập nhật hồ sơ | Chỉnh sửa họ tên, số điện thoại, ảnh đại diện (qua upload công khai) | `GET /api/users/me`, `PATCH /api/users/me`, `POST /api/storage/public-images` | Email không tự đổi trực tiếp |
| Lối tắt tài khoản `CUSTOMER` & Đăng xuất | Link tới địa chỉ, yêu thích, đơn hàng, phòng 3D (chỉ hiện nếu có `CUSTOMER`) và nút đăng xuất | `POST /api/auth/logout` | Thu hồi Refresh Token & ngắt Socket.IO |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lưu thông tin cá nhân | `Save` | Gọi `PATCH /api/users/me`, cập nhật `AuthContext` và hiện toast thành công | `disabled` + loading khi gửi hoặc form chưa thay đổi | Đã đăng nhập (chủ sở hữu) |
| Tải ảnh đại diện | `Upload` | Tải ảnh `<= 5 MB` qua `POST /api/storage/public-images` | `disabled` + loading khi upload | Đã đăng nhập |
| Sang kênh nhà bán hàng | `Store` | Điều hướng tới `/seller` | Không | Có vai trò `SELLER` |
| Sang trang quản trị | `ShieldCheck` | Điều hướng tới `/admin` | Không | Có vai trò `ADMIN` |
| Đăng xuất | `LogOut` | Hộp thoại xác nhận, gọi `POST /api/auth/logout`, xóa phiên và về `/login` | `disabled` + loading khi gửi | Đã đăng nhập |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại xác nhận đăng xuất / cập nhật | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton form hồ sơ và thẻ vai trò trên nền `surface`.
- **Rỗng:** Nếu người dùng chưa điền số điện thoại/ảnh đại diện, hiển thị hướng dẫn ngắn và nút cập nhật ngay.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập (`401`) chuyển `/login?redirect=/account`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `fullName` | `2`–`100` ký tự | *"Họ tên cần từ 2 đến 100 ký tự."* |
| `phone` | Định dạng SĐT Việt Nam hợp lệ (`10` số) | *"Số điện thoại không đúng định dạng."* |
| Ảnh đại diện | `JPEG`/`PNG`/`WebP`, `<= 5 MB` | Quá dung lượng/sai loại báo lỗi `400`/`413` |

## Responsive

- **320px / 375px:** 1 cột xếp dọc thẻ vai trò, form hồ sơ và các liên kết nhanh, hiển thị thanh điều hướng dưới (với `CUSTOMER`).
- **768px / 1280px:** Bố cục 2 cột trong container `1280px` (sidebar menu tài khoản trái + nội dung phải).

## Tiêu chí nghiệm thu

- [ ] Cả tài khoản `ADMIN` thuần, `CUSTOMER` thuần và `CUSTOMER` kiêm `SELLER` đều mở được `/account` mà không gặp `403`.
- [ ] Sửa họ tên và bấm `Lưu thông tin cá nhân` trả `200`, dữ liệu mới giữ nguyên sau khi tải lại trang.
- [ ] Bấm `Đăng xuất` gọi `POST /api/auth/logout`, thu hồi phiên và chuyển về `/login`.
