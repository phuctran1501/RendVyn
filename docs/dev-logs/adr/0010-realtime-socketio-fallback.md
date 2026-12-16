---
status: proposed
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0010: Dùng Socket.IO (HTTP long-polling upgrade WebSocket) cho thông báo và tiến trình nền

## Bối cảnh

RENDVYN cần đẩy thông báo trên chuông (`NotificationType`) tới người dùng (`CUSTOMER`, `SELLER`, `ADMIN`) ngay khi phát sinh sự kiện từ hệ thống hoặc vai trò khác (như `ADMIN` duyệt/từ chối cửa hàng, đơn hàng đổi trạng thái, webhook thanh toán), đồng thời cập nhật trạng thái xử lý nền (như tiến trình tái dựng phòng 3D ở Phase 3) mà không tạo bản ghi spam trong chuông. Hệ thống cần tự động fallback sang cơ chế tương thích HTTP nếu mạng hoặc proxy chặn kết nối WebSocket (tương tự cơ chế của SignalR).

## Các phương án

1. **Socket.IO (`@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io-client`) với mặc định `transports: ['polling', 'websocket']`**
   - Ưu: Kết nối an toàn qua HTTP long-polling trước rồi tự upgrade ngay lên WebSocket cho độ trễ thấp, đồng thời giữ polling khi WebSocket bị mạng/proxy chặn; chạy ổn định trên mọi bản Socket.IO v4, tích hợp gọn với NestJS Gateway và hỗ trợ gửi JWT qua `auth` handshake để join room `user:<userId>`.
   - Nhược: Nặng hơn WebSocket thuần hoặc SSE một chút ở lớp giao thức.
2. **SSE (`@Sse()` trong NestJS) + tự viết fallback polling ở FE**
   - Ưu: Giao thức HTTP nhẹ, đẩy 1 chiều có sẵn trong NestJS.
   - Nhược: Không tự fallback sang polling khi gặp môi trường chặn kết nối stream dài, phải tự quản lý logic chuyển đổi và auth header ở FE phức tạp hơn.
3. **Polling thuần bằng TanStack Query**
   - Ưu: Đơn giản nhất, không giữ kết nối mở lâu.
   - Nhược: Cập nhật bị trễ theo chu kỳ hỏi hoặc tạo nhiều request lặp lại không cần thiết.

## Quyết định

Chọn **Socket.IO** cấu hình mặc định `transports: ['polling', 'websocket']` (kết nối an toàn qua HTTP rồi tự upgrade lên WebSocket, giữ polling khi WebSocket bị chặn) để đẩy thông báo trên chuông và cập nhật trạng thái xử lý nền. Phạm vi chỉ giới hạn cho thông báo và trạng thái hệ thống; không mở rộng sang chat trực tiếp hoặc livestream trong MVP.

## Hệ quả

- **Được:** Trải nghiệm cập nhật tức thì kèm cơ chế fallback ổn định giống SignalR trên mọi bản Socket.IO v4, phân quyền theo room `user:<userId>` qua JWT handshake.
- **Mất hoặc rủi ro:** Trên gói free của Render khi server ngủ, kết nối Socket.IO có thể mất vài chục giây cold-start để nối lại; nếu về sau chạy nhiều instance backend thì cần bổ sung `@socket.io/redis-adapter`.
- **Việc phải làm theo:** Cập nhật mục Realtime, Thư viện được phép, Không dùng và Hệ quả trong `STACK.md`; BE phải chủ động ngắt toàn bộ socket trong room `user:<userId>` khi tài khoản bị `LOCKED` hoặc đăng xuất, và FE phải cập nhật `socket.auth.token` sau mỗi lần refresh access token; thiết kế Gateway và event realtime ở Giai đoạn 3 (`system-architecture.md`).
