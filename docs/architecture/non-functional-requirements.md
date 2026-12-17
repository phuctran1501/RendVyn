---
status: approved
updated: 2026-12-17
---

# Yêu cầu phi chức năng

Những mục tiêu kỹ thuật đo được và cách kiểm tra phù hợp quy mô đồ án RENDVYN theo [STACK.md](../../STACK.md) và [PRODUCT.md](../../PRODUCT.md).

| Nhóm | Mục tiêu | Cách đo |
| --- | --- | --- |
| **Hiệu năng** | API đọc danh sách/chi tiết sản phẩm (`GET /api/products`) đạt `p95 < 500 ms` ở môi trường local/staging có index FTS; chuyển tiếp trang Next.js mượt (`LCP < 2.5s` trên mạng chuẩn); khung hình `Guided Room Scan` nén trước khi gửi và mỗi ảnh upload công khai `<= 5 MB` | Đo bằng log thời gian xử lý HTTP trong NestJS, Chrome DevTools / Lighthouse, kiểm tra middleware `413` cho upload |
| **Khả dụng** | Hệ thống TMĐT cốt lõi (duyệt hàng, giỏ hàng, đặt hàng, thanh toán) hoạt động bình thường khi dịch vụ AI hoặc Redis không khả dụng (`BR-AI-05`); Render gói free có bước đánh thức trước khi demo và GitHub Actions cron chạy định kỳ chống lỡ job | Test tắt `AI_API_KEY` và `REDIS_URL` trong Jest/local để xác nhận luồng TMĐT không lỗi |
| **Bảo mật** | Mật khẩu băm `bcrypt`, Access Token `15 phút`, Refresh Token `7 ngày` lưu hash xoay vòng, OTP `5 phút`; 100% endpoint quản trị và tài nguyên riêng tư kiểm tra quyền + quyền sở hữu ở BE (`401`/`403`); webhook Stripe xác minh chữ ký `rawBody`; chặn lộ bí mật bằng `gitleaks`; Socket.IO ngắt kết nối ngay khi `LOCKED`/logout | Chạy bộ test phân quyền Jest + Supertest, chạy `gitleaks` ở pre-commit & GitHub Actions CI |
| **Thiết bị và trình duyệt** | Web responsive chạy ổn trên Chrome/Edge desktop (`1280px+`) cho quản trị & thiết kế 3D, và trình duyệt di động (`375px+` Chrome Android / Safari iOS hỗ trợ WebRTC camera) cho `GUIDED_SCAN` | Kiểm tra giao diện bằng `playwright-cli` ở desktop và mobile viewport; test camera thực tế ở Phase 3 |
| **Khả năng truy cập** | Đạt chuẩn tương phản màu tối thiểu **WCAG AA** (`4.5:1` chữ thường, `3:1` chữ lớn/icon); thao tác form có nhãn rõ ràng, thông báo lỗi đọc được và hỗ trợ điều hướng bàn phím cơ bản | Chạy `node scripts/design/contrast.mjs` ở Giai đoạn 5 và kiểm tra khi duyệt spec trang |
| **Dữ liệu và sao lưu** | Mọi thao tác tiền, tồn kho (`reservedStock`/`totalStock`) và tách đơn bọc `prisma.$transaction` ACID; ảnh quét phòng tạm bắt buộc xóa (`PURGED`) khi hết TTL; DB production tách riêng khỏi DB dev/test và bật backup tự động theo chính sách Supabase/Neon | Test tranh chấp/trừ kho đồng thời và test idempotency bằng Jest + Supertest trên DB test riêng |
| **Giới hạn tần suất** | Áp dụng `@nestjs/throttler` giới hạn đăng nhập, đăng ký, gửi/xác thực OTP (ví dụ tối đa `5–10` lần/phút theo IP/tài khoản) và endpoint AI gợi ý để tránh brute-force hoặc đốt quota API | Gửi request vượt ngưỡng trong integration test và xác nhận BE trả mã `429 Too Many Requests` |
| **Chi phí vận hành** | Tổng chi phí hạ tầng ở giai đoạn đồ án/MVP = **0 VNĐ/tháng** bằng gói miễn phí (Vercel, Render, Supabase/Neon, Cloudinary, Resend/Brevo, Stripe Test Mode, Gemini free tier) | Theo dõi dashboard hạn mức miễn phí của từng dịch vụ trước các buổi nghiệm thu/demo |

## Chưa chốt

- Ngưỡng giới hạn số lượng yêu cầu cụ thể cho từng route AI (Phase 2) và khung hình tối đa mỗi phiên quét 3D (Phase 3).
- Tần suất chạy cụ thể của GitHub Actions scheduled workflow (`CRON_SECRET`) trên Render gói free (ví dụ mỗi 15 phút hay mỗi giờ).
