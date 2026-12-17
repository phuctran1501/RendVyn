---
status: approved
updated: 2026-12-17
route: "/login"
roles: ["GUEST"]
stories: ["US-06"]
---

# Đăng nhập

- **Vị trí file:** `FE_RendVyn/src/app/(public)/login/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép người dùng nhập email và mật khẩu để xác thực nhận Access Token / Refresh Token và chuyển về trang trước đó (`?redirect=...`) hoặc trang chủ theo vai trò.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Form đăng nhập | Nhập `email`, `password` (có nút ẩn/hiện mật khẩu), validate `zod` | `POST /api/auth/login` | Quản lý phiên qua `AuthContext` |
| Liên kết điều hướng phụ | Dẫn sang `/forgot-password` và `/register` | — | Không cần API |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Đăng nhập | `LogIn` | Submit form gọi `POST /api/auth/login`, lưu phiên, tự chuyển `redirect` hoặc `/` (hoặc `/admin` nếu `ADMIN`) | `disabled` + loading khi đang gọi API | Chỉ `GUEST` (đã login tự redirect) |
| Hiện/ẩn mật khẩu | `Eye` / `EyeOff` | Chuyển đổi kiểu input `password` ↔ `text` | Không | Công khai |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Thông báo lỗi inline / chuyển trạng thái nút | `fade` |

## Trạng thái giao diện

- **Đang tải:** Nếu đang kiểm tra phiên sẵn có khi vừa mở trang, hiển thị skeleton khung thẻ đăng nhập căn giữa.
- **Rỗng:** Không áp dụng (form cố định).
- **Lỗi:** Hiển thị banner lỗi rõ ràng từ BE ngay trên form (sai email/mật khẩu `401`, tài khoản bị khóa `403`, giới hạn tần suất `429`).
- **Không đủ quyền:** Nếu tài khoản đang `UserStatus = LOCKED`, BE trả `403 ACCOUNT_LOCKED` và hiển thị *"Tài khoản của bạn đã bị khóa bởi quản trị viên."*

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `email` | Bắt buộc, đúng định dạng email | *"Vui lòng nhập email hợp lệ."* |
| `password` | Bắt buộc, tối thiểu `8` ký tự | *"Mật khẩu phải có ít nhất 8 ký tự."* |
| Chưa xác minh email | BE trả `403 EMAIL_NOT_VERIFIED` | Hiện nút nhanh sang `/register?step=verify&email=...` |
| Tài khoản `LOCKED` | BE trả `403 ACCOUNT_LOCKED` | Hiển thị thông báo khóa tài khoản (`BR-AUTH-03`) |
| Vượt giới hạn đăng nhập | BE trả `429` | Hiển thị *"Bạn thử quá nhiều lần, vui lòng đợi ít phút."* |

## Responsive

- **320px / 375px:** Thẻ form 1 cột căn giữa padding `16px`, nút/ô nhập cao tối thiểu `44px`, không hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Thẻ form tối đa `420px` căn giữa trên nền `page`.

## Tiêu chí nghiệm thu

- [ ] Nhập thông tin tài khoản `ACTIVE` đăng nhập thành công, nhận phiên đăng nhập và quay lại trang đích (`US-06`).
- [ ] Tài khoản `LOCKED` đăng nhập bị từ chối với mã `403` và thấy thông báo bị khóa.
- [ ] Bấm nút submit trong lúc đang gọi API không gửi lặp request thứ 2 (`disabled`).
