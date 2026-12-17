---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `auth`

Tham chiếu quy ước chung tại [api-conventions.md](../api-conventions.md), quy tắc `BR-AUTH-03`, story `US-06` và bảng `User`, `RefreshToken`, `OtpCode` trong [database-design.md](../../database/database-design.md). Mọi endpoint xác thực đều áp dụng giới hạn tần suất (`@nestjs/throttler`).

---

## POST /api/auth/register

- **Quyền:** Công khai (`GUEST`)
- **Mục tiêu:** Đăng ký tài khoản `CUSTOMER`, băm mật khẩu (`bcrypt`), tạo OTP `VERIFY_EMAIL` (hết hạn `5 phút`) và gửi qua `mail` (Mailpit/Resend/Brevo).

**Request Body:**

```json
{
  "email": "nguyen.an@example.com",
  "password": "StrongPassword123!",
  "fullName": "Nguyễn Văn An",
  "phone": "0901234567"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `email` | `string` | Bắt buộc, đúng định dạng email, chuẩn hóa lowercase/trim |
| `password` | `string` | Bắt buộc, `8–72` ký tự (gồm chữ hoa, chữ thường, số) |
| `fullName` | `string` | Bắt buộc, `2–100` ký tự |
| `phone` | `string?` | Tùy chọn, SĐT Việt Nam hợp lệ (`10` chữ số bắt đầu bằng `0`) |

**Response thành công (`201`):**

```json
{
  "success": true,
  "message": "Đăng ký thành công, vui lòng kiểm tra email để nhập mã OTP xác minh",
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "nguyen.an@example.com",
    "otpExpiresInSeconds": 300
  }
}
```

**Bảng mã lỗi:** `400` (dữ liệu sai định dạng), `409` (`EMAIL_ALREADY_EXISTS`), `429` (vượt tần suất), `503` (gửi email OTP lỗi).

---

## POST /api/auth/verify-email

- **Quyền:** Công khai (`GUEST`)
- **Mục tiêu:** Kiểm tra mã OTP `VERIFY_EMAIL`, đánh dấu `usedAt` và cập nhật `emailVerifiedAt` cho `User`.

**Request Body:**

```json
{
  "email": "nguyen.an@example.com",
  "otpCode": "482910"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `email` | `string` | Bắt buộc, đúng định dạng email |
| `otpCode` | `string` | Bắt buộc, đúng `6` chữ số |

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Xác minh email thành công",
  "data": { "verified": true }
}
```

**Bảng mã lỗi:** `400` (`OTP_INVALID` hoặc `OTP_EXPIRED`), `403` (`ACCOUNT_LOCKED`), `404` (email không tồn tại), `409` (`EMAIL_ALREADY_VERIFIED`), `429` (nhập sai quá số lần).

---

## POST /api/auth/resend-otp

- **Quyền:** Công khai (`GUEST`)
- **Mục tiêu:** Gửi lại mã OTP mới (`VERIFY_EMAIL` hoặc `RESET_PASSWORD`), vô hiệu hóa mã OTP cũ chưa dùng.

**Request Body:**

```json
{
  "email": "nguyen.an@example.com",
  "purpose": "VERIFY_EMAIL"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `email` | `string` | Bắt buộc, đúng định dạng email |
| `purpose` | `string` | Bắt buộc, một trong `VERIFY_EMAIL`, `RESET_PASSWORD` |

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Đã gửi lại mã OTP qua email",
  "data": { "otpExpiresInSeconds": 300, "cooldownSeconds": 60 }
}
```

**Bảng mã lỗi:** `400` (dữ liệu sai), `403` (`ACCOUNT_LOCKED`), `409` (`EMAIL_ALREADY_VERIFIED` nếu purpose là `VERIFY_EMAIL`), `429` (chưa hết cooldown `60s`), `503` (lỗi dịch vụ mail).

---

## POST /api/auth/login

- **Quyền:** Công khai (`GUEST`)
- **Mục tiêu:** Xác thực email/mật khẩu, kiểm tra `emailVerifiedAt` và `UserStatus === ACTIVE`, cấp Access Token (`15m`) và Refresh Token (`7d`, lưu hash trong `RefreshToken`).

**Request Body:**

```json
{
  "email": "nguyen.an@example.com",
  "password": "StrongPassword123!"
}
```

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "accessToken": "<jwt_access_token>",
    "refreshToken": "<refresh_token>",
    "expiresInSeconds": 900,
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "nguyen.an@example.com",
      "fullName": "Nguyễn Văn An",
      "phone": "0901234567",
      "avatarUrl": null,
      "roles": ["CUSTOMER"],
      "status": "ACTIVE"
    }
  }
}
```

**Bảng mã lỗi:** `400` (thiếu/sai định dạng), `401` (`INVALID_CREDENTIALS` — sai email hoặc mật khẩu), `403` (`ACCOUNT_LOCKED` khi `UserStatus = LOCKED`, hoặc `EMAIL_NOT_VERIFIED` khi chưa xác minh email), `429` (quá số lần thử).

---

## POST /api/auth/refresh

- **Quyền:** Công khai (có `refreshToken` hợp lệ)
- **Mục tiêu:** Xác minh Refresh Token hash trong `RefreshToken` chưa hết hạn/thu hồi, thu hồi token cũ và phát cặp Access + Refresh Token mới (rotation).

**Request Body:**

```json
{
  "refreshToken": "<refresh_token>"
}
```

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Làm mới phiên đăng nhập thành công",
  "data": {
    "accessToken": "<new_jwt_access_token>",
    "refreshToken": "<new_refresh_token>",
    "expiresInSeconds": 900
  }
}
```

**Bảng mã lỗi:** `400` (thiếu token), `401` (`REFRESH_TOKEN_INVALID` hoặc `REFRESH_TOKEN_EXPIRED`), `403` (`ACCOUNT_LOCKED` nếu tài khoản đã bị khóa).

---

## POST /api/auth/logout

- **Quyền:** Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`)
- **Mục tiêu:** Thu hồi `RefreshToken` hiện tại (hoặc toàn bộ phiên của user) và ngắt toàn bộ socket trong room `user:<userId>`.

**Request Body:**

```json
{
  "refreshToken": "<refresh_token>"
}
```

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Đăng xuất thành công",
  "data": null
}
```

**Bảng mã lỗi:** `401` (chưa đăng nhập / token hết hạn), `403` (`ACCOUNT_LOCKED`).

---

## POST /api/auth/forgot-password

- **Quyền:** Công khai (`GUEST`)
- **Mục tiêu:** Tạo mã OTP `RESET_PASSWORD` (hết hạn `5 phút`) gửi tới email người dùng nếu tài khoản tồn tại và đang `ACTIVE`.

**Request Body:**

```json
{
  "email": "nguyen.an@example.com"
}
```

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Nếu email tồn tại trong hệ thống, mã OTP đặt lại mật khẩu đã được gửi",
  "data": { "otpExpiresInSeconds": 300 }
}
```

**Bảng mã lỗi:** `400` (sai định dạng email), `403` (`ACCOUNT_LOCKED`), `429` (vượt tần suất), `503` (lỗi dịch vụ mail).

---

## POST /api/auth/reset-password

- **Quyền:** Công khai (`GUEST`)
- **Mục tiêu:** Xác minh OTP `RESET_PASSWORD`, cập nhật `passwordHash` mới và thu hồi toàn bộ `RefreshToken` đang hoạt động của user.

**Request Body:**

```json
{
  "email": "nguyen.an@example.com",
  "otpCode": "739104",
  "newPassword": "NewStrongPassword456!"
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `email` | `string` | Bắt buộc, đúng định dạng email |
| `otpCode` | `string` | Bắt buộc, `6` chữ số |
| `newPassword` | `string` | Bắt buộc, `8–72` ký tự |

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "Đặt lại mật khẩu thành công, vui lòng đăng nhập lại",
  "data": null
}
```

**Bảng mã lỗi:** `400` (`OTP_INVALID`, `OTP_EXPIRED` hoặc mật khẩu yếu), `403` (`ACCOUNT_LOCKED`), `429` (quá số lần).
