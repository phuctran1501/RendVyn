---
status: accepted
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0009: Deploy FE trên Vercel, BE trên Render và gửi email qua HTTP API

## Bối cảnh

Frontend dùng Next.js (TypeScript) và Backend dùng NestJS (TypeScript) là hai project tách biệt trong cùng repo. Hệ thống cần gửi email OTP xác minh, quên mật khẩu và thông báo vận hành, đồng thời cần quy trình CI tự động kiểm tra trước khi merge. Các nền tảng deploy gói miễn phí thường chặn cổng SMTP 587 khi chạy trên production.

## Các phương án

1. **Vercel (FE) + Render (BE) + GitHub Actions (CI); Email dùng Mailpit (Docker local) khi dev và Resend/Brevo HTTP API khi deploy**
   - Ưu: Vercel tối ưu tốt nhất cho Next.js; Render dễ triển khai NestJS container/Node kèm cron hoặc worker; dùng HTTP API (Resend hoặc Brevo) tránh hoàn toàn lỗi bị chặn cổng SMTP trên gói free; Mailpit bắt email cục bộ rất gọn khi dev.
   - Nhược: Gói free của Render tự ngủ khi không có truy cập, khiến request đầu tiên chậm vài chục giây.
2. **Vercel (FE) + Railway/Fly.io (BE)**
   - Ưu: Ít bị ngủ hơn trên một số gói trả phí/trial.
   - Nhược: Giới hạn giờ/credit miễn phí ít phù hợp cho dự án cá nhân chạy lâu dài không phát sinh chi phí.
3. **Dùng SMTP trực tiếp (Gmail/Brevo SMTP) cả khi deploy**
   - Ưu: Không đổi cấu hình so với nodemailer SMTP truyền thống.
   - Nhược: Nguy cơ cao bị chặn kết nối outbound SMTP cổng 587/465 ở môi trường cloud free tier.

## Quyết định

Chọn **Vercel cho Frontend**, **Render cho Backend**, **GitHub Actions cho CI**, gửi email qua **Mailpit (Docker local) khi dev + Resend hoặc Brevo HTTP API khi deploy**, và lập lịch job định kỳ (`BR-ORDER-10`, `BR-INV-04`, `BR-DATA-02`) bằng **`@nestjs/schedule` khi dev + GitHub Actions scheduled workflow gọi endpoint nội bộ bảo vệ bằng `CRON_SECRET` khi deploy** để không bị lỡ job khi Render free ngủ.

## Hệ quả

- **Được:** Tách biệt pipeline deploy FE/BE rõ ràng, không mất phí hạ tầng ở giai đoạn đồ án, tránh lỗi chặn cổng SMTP và không bị bỏ lỡ cron job trên Render free tier.
- **Mất hoặc rủi ro:** Render gói free tự ngủ sau 15 phút không truy cập (cần gọi đánh thức trước khi demo) và Supabase free tự tạm dừng sau 7 ngày không truy cập; cần chốt giữa Resend và Brevo trước khi cấu hình môi trường production.
- **Việc phải làm theo:** Cập nhật `STACK.md`; ghi việc chọn giữa Resend và Brevo vào mục Chưa chốt; cấu hình dịch vụ Mailpit trong `docker-compose.yml` và workflow cron trong `.github/workflows/` ở Giai đoạn 3/6.
