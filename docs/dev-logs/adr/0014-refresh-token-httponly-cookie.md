---
status: accepted
date: 2026-12-19
deciders: Nhóm RENDVYN (Owner duyệt)
supersedes:
---

# ADR-0014: Lưu refresh token trong cookie httpOnly, gọi API qua cùng domain với Frontend

## Bối cảnh

[ADR-0006](0006-authentication-jwt-and-otp.md) chốt access token ngắn hạn và refresh token xoay vòng, nhưng chưa ghi Frontend cất refresh token ở đâu. Contract ban đầu trả refresh token trong body, nên Frontend phải giữ ở nơi JavaScript đọc được. Nếu trang dính XSS (kẻ xấu chèn được mã vào trang), refresh token `7 ngày` có thể bị lấy.

Cần chốt lúc này vì `T-05` (Frontend) và `T-07` (Backend) đều chưa code. Frontend chạy trên Vercel, Backend trên Render nên khác domain; Safari mặc định chặn cookie khác domain.

ADR này bổ sung cho ADR-0006, không thay thế.

## Các phương án

1. **Refresh token trong body, Frontend lưu `localStorage`**
   - Ưu: Ít việc nhất, không phụ thuộc cookie.
   - Nhược: Dính XSS thì lộ refresh token.
2. **Cookie `httpOnly`, trình duyệt gọi thẳng domain của Backend**
   - Ưu: JavaScript không đọc được refresh token.
   - Nhược: Là cookie khác domain nên Safari chặn, phải dùng `SameSite=None` và tự thêm chống CSRF.
3. **Cookie `httpOnly`, Next.js chuyển tiếp `/api/*` sang Backend bằng `rewrites`**
   - Ưu: JavaScript không đọc được refresh token; trình duyệt thấy cùng một domain nên dùng được `SameSite=Strict` và không bị chặn như cookie khác domain.
   - Nhược: Thêm một chặng mạng và phụ thuộc cấu hình chuyển tiếp trên Vercel.

## Quyết định

Chọn **phương án 3**.

- **Access token:** trả trong body, Frontend chỉ giữ trong bộ nhớ, gửi qua header `Authorization: Bearer`.
- **Refresh token:** chỉ nằm trong cookie `rendvyn_refresh_token`, không xuất hiện trong body. Thuộc tính: `HttpOnly`, `SameSite=Strict`, `Path=/api/auth`, `Max-Age` `7 ngày`, không đặt `Domain`, `Secure` khi `NODE_ENV=production`.
- **REST API:** trình duyệt gọi `/api/*` trên domain Frontend. `rewrites` trong `next.config.ts` chuyển tiếp sang `API_PROXY_TARGET`. Đây chỉ là chuyển tiếp, không viết nghiệp vụ trong Next.js.
- **Socket.IO, webhook Stripe, cron:** vẫn gọi thẳng Backend. Socket.IO xác thực bằng access token theo [ADR-0010](0010-realtime-socketio-fallback.md), không dùng cookie.
- **CSRF** (trang khác lừa trình duyệt gửi request kèm cookie): cookie `SameSite=Strict` không được gửi từ trang khác; các API còn lại dùng header `Authorization` nên không bị ảnh hưởng.

## Hệ quả

- **Được:** XSS không đọc được refresh token. F5 vẫn giữ đăng nhập.
- **Mất hoặc rủi ro:**
  - XSS vẫn có thể gọi API khi người dùng đang mở trang. Cookie `httpOnly` giảm thiệt hại, không thay cho việc chống XSS.
  - Qua chuyển tiếp, Backend có thể thấy IP của Vercel thay vì IP người dùng, khiến `@nestjs/throttler` tính chung giới hạn cho mọi người. `T-07` phải xử lý cách lấy IP thật và không tin header do client tự gửi.
  - Khi deploy phải thử upload `5 MB` và request lúc Render vừa thức dậy, vì chặng chuyển tiếp có thể có giới hạn riêng.
- **Việc phải làm theo:**
  - Sau khi ADR được duyệt: thêm liên kết ADR và gói `cookie-parser` (Backend đọc cookie) vào `STACK.md`.
  - `T-05`: thêm `rewrites`, cập nhật `FE_RendVyn/.env.example` và `SETUP.md` theo biến môi trường mới.
  - `T-07`: cài đặt đặt, đọc và xóa cookie theo [auth.md](../../api-spec/modules/auth.md).
