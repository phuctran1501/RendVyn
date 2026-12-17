---
status: approved
updated: 2026-12-17
route: "/forgot-password"
roles: ["GUEST"]
stories: ["US-06"]
---

# Quên và đặt lại mật khẩu bằng OTP

- **Vị trí file:** `FE_RendVyn/src/app/(public)/forgot-password/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép người dùng quên mật khẩu yêu cầu gửi mã OTP qua email (`5 phút`) và đặt lại mật khẩu mới an toàn.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bước 1: Nhập email nhận OTP | Nhập `email` để nhận mã đặt lại mật khẩu | `POST /api/auth/forgot-password` | Phản hồi trung tính tránh dò email nếu BE yêu cầu |
| Bước 2: Đặt lại mật khẩu | Nhập `otp` (6 số), `newPassword`, `confirmPassword` | `POST /api/auth/reset-password`, `POST /api/auth/resend-otp` | Xong chuyển `/login` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Gửi mã OTP | `Mail` | Gọi `POST /api/auth/forgot-password`, chuyển sang bước 2 | `disabled` + loading khi đang gửi | Chỉ `GUEST` |
| Đặt lại mật khẩu | `KeyRound` | Gọi `POST /api/auth/reset-password`, thành công toast và chuyển `/login` | `disabled` + loading khi gửi | Chỉ `GUEST` |
| Gửi lại OTP | `RotateCcw` | Gọi `POST /api/auth/resend-otp` | `disabled` khi cooldown `60s` | Chỉ `GUEST` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển bước nhập email sang nhập OTP | `fade` |

## Trạng thái giao diện

- **Đang tải:** Nút gửi ở trạng thái loading, vô hiệu hóa nhập lại trong khi chờ BE.
- **Rỗng:** Không áp dụng.
- **Lỗi:** OTP sai/hết hạn (`400`), vượt giới hạn gửi lại (`429`), tài khoản bị khóa (`403`) hiển thị message BE rõ ràng.
- **Không đủ quyền:** Người đã đăng nhập điều hướng sang `/account` để đổi mật khẩu trong hồ sơ.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `email` | Đúng định dạng email | *"Vui lòng nhập email hợp lệ."* |
| `otp` | Đúng `6` chữ số | *"Mã OTP gồm 6 chữ số."* |
| `newPassword` / `confirmPassword` | Tối thiểu `8` ký tự, 2 ô phải trùng khớp | *"Mật khẩu mới tối thiểu 8 ký tự và phải khớp nhau."* |

## Responsive

- **320px / 375px:** Thẻ căn giữa 1 cột, cao chạm tối thiểu `44px`, ẩn thanh điều hướng dưới.
- **768px / 1280px:** Thẻ tối đa `440px` căn giữa trên nền `page`.

## Tiêu chí nghiệm thu

- [ ] Gửi email hợp lệ chuyển sang bước nhập OTP và gửi lại OTP sau 60s.
- [ ] Nhập OTP hợp lệ và mật khẩu mới đặt lại thành công, đăng nhập được ở `/login` với mật khẩu mới.
- [ ] Nhập OTP sai/hết hạn nhận lỗi `400` và hiển thị rõ ràng.
