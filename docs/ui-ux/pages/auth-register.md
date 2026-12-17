---
status: approved
updated: 2026-12-17
route: "/register"
roles: ["GUEST"]
stories: ["US-06"]
---

# Đăng ký và xác minh OTP email

- **Vị trí file:** `FE_RendVyn/src/app/(public)/register/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách vãng lai (`GUEST`) tự đăng ký tài khoản `CUSTOMER` và hoàn tất xác minh email bằng mã OTP `5 phút` trước khi đăng nhập sử dụng hệ thống.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bước 1: Form đăng ký | Nhập `fullName`, `email`, `phone`, `password`, `confirmPassword` | `POST /api/auth/register` | Gửi OTP xác minh qua email |
| Bước 2: Form nhập mã OTP | Nhập mã OTP `6` chữ số kèm bộ đếm ngược gửi lại (60s) và thời hạn OTP `5 phút` | `POST /api/auth/verify-email`, `POST /api/auth/resend-otp` | Hỗ trợ mở thẳng bước 2 qua `?step=verify&email=...` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Đăng ký tài khoản | `UserPlus` | Gọi `POST /api/auth/register`, thành công chuyển sang bước nhập OTP | `disabled` + loading khi đang gửi | Chỉ `GUEST` |
| Xác minh email | `CheckCircle2` | Gọi `POST /api/auth/verify-email`, thành công toast báo và chuyển `/login` | `disabled` + loading khi gửi hoặc OTP chưa đủ 6 số | Chỉ `GUEST` |
| Gửi lại mã OTP | `RotateCcw` | Gọi `POST /api/auth/resend-otp` | `disabled` trong lúc đếm ngược cooldown `60s` | Chỉ `GUEST` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển giữa bước 1 và bước 2 OTP | `fade` |

## Trạng thái giao diện

- **Đang tải:** Nếu đã đăng nhập tự chuyển hướng về `/`, không hiển thị nhấp nháy form.
- **Rỗng:** Không áp dụng.
- **Lỗi:** Email đã tồn tại (`409`), OTP sai hoặc hết hạn (`400`), quá số lần (`429`) hiển thị rõ từ BE.
- **Không đủ quyền:** Người đã đăng nhập được điều hướng về `/`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `fullName` | `2`–`100` ký tự | *"Họ tên cần từ 2 đến 100 ký tự."* |
| `email` | Đúng định dạng email, trùng trả `409` | *"Email không hợp lệ."* / *"Email này đã được đăng ký."* |
| `password` & `confirmPassword` | Tối thiểu `8` ký tự, 2 ô phải khớp nhau | *"Mật khẩu xác nhận không khớp."* |
| `otp` | Đúng `6` chữ số | *"Mã OTP gồm 6 chữ số."* |

## Responsive

- **320px / 375px:** Thẻ căn giữa 1 cột, padding `16px`, ô nhập cao tối thiểu `44px`, không hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Thẻ tối đa `460px` căn giữa trên nền `page`.

## Tiêu chí nghiệm thu

- [ ] Đăng ký thông tin hợp lệ chuyển sang màn hình nhập OTP và gửi OTP về Mailpit (`US-06`).
- [ ] Nhập đúng mã OTP kích hoạt tài khoản `CUSTOMER` `ACTIVE` và cho phép đăng nhập ở `/login`.
- [ ] Đăng ký email trùng bị chặn với mã `409`, nhập OTP sai bị chặn `400`.
