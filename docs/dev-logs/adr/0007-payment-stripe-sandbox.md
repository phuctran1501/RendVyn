---
status: proposed
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0007: Thanh toán trực tuyến bằng Stripe Test Mode song song COD

## Bối cảnh

Nghiệp vụ RENDVYN yêu cầu hỗ trợ hai phương thức thanh toán trong MVP: `COD` và **một cổng thanh toán trực tuyến ở môi trường Sandbox**. Khi khách thanh toán online cho giỏ hàng gồm nhiều cửa hàng, hệ thống tạo một giao dịch thanh toán chung cho cả lượt checkout, xử lý webhook bất đồng bộ, chống ghi nhận trùng lặp (idempotency), và hỗ trợ hoàn tiền một phần hoặc toàn phần khi hủy đơn hoặc trả hàng.

## Các phương án

1. **Stripe Test Mode (song song COD)**
   - Ưu: Hỗ trợ đầy đủ PaymentIntent/Checkout Session, webhook có chữ ký, idempotency key, và API hoàn tiền một phần/toàn phần ngay trên sandbox mà không cần đăng ký pháp nhân doanh nghiệp. Tài liệu và SDK TypeScript rất chuẩn.
   - Nhược: Tiền tệ mặc định quốc tế (khi test với VND cần lưu ý quy tắc zero-decimal currency của Stripe).
2. **VNPay Sandbox**
   - Ưu: Quen thuộc với người dùng Việt Nam, hỗ trợ VND và IPN webhook.
   - Nhược: API hoàn tiền và một số luồng test trên sandbox bị giới hạn hoặc yêu cầu thủ tục phê duyệt tài khoản test.
3. **Chuyển khoản thủ công VietQR (theo preset)**
   - Ưu: Không cần tích hợp cổng thanh toán.
   - Nhược: Không đáp ứng yêu cầu nghiệp vụ của RENDVYN là có cổng thanh toán trực tuyến Sandbox tự động xử lý webhook và hoàn tiền.

## Quyết định

Chọn **Stripe Test Mode** cho phương thức thanh toán trực tuyến (`ONLINE_SANDBOX`) song song với `COD` để hỗ trợ đầy đủ webhook, idempotency và hoàn tiền toàn phần/một phần ngay trong môi trường phát triển.

## Hệ quả

- **Được:** Triển khai và kiểm thử trọn vẹn luồng thanh toán thực tế (tạo giao dịch, webhook xác nhận `PAID`, idempotency, refund từng phần) cho portfolio Backend.
- **Mất hoặc rủi ro:** Cần kiểm tra chữ ký webhook Stripe (`rawBody`) trong NestJS. Lưu ý Stripe xử lý `VND` là *zero-decimal currency* và áp dụng mức tối thiểu giao dịch, nên đơn test thanh toán online cần tối thiểu `>= 15.000 VND` để tránh lỗi `amount_too_small`.
- **Việc phải làm theo:** Cập nhật `STACK.md`; triển khai lớp mock/adapter Stripe cho Jest + Supertest để không phụ thuộc mạng khi chạy test tự động; mô tả rõ luồng thanh toán và hoàn tiền với Stripe ở `system-architecture.md` và `api-spec.md` trong Giai đoạn 3.
