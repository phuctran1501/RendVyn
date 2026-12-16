---
status: proposed
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0005: Dùng PostgreSQL (Docker local + Supabase/Neon) và Redis tùy chọn

## Bối cảnh

Hệ thống quản lý dữ liệu có quan hệ chặt chẽ như đơn hàng đa nhà bán hàng, phân bổ giảm giá xuống từng `OrderItem`, tồn kho giữ chỗ `reservedStock`, và cần giao dịch ACID qua `prisma.$transaction`. Ngoài ra, khi chạy integration test bằng Jest + Supertest cần tránh làm bẩn dữ liệu phát triển hoặc dữ liệu dùng chung.

## Các phương án

1. **PostgreSQL chạy Docker local khi dev (kèm DB test riêng) + Supabase hoặc Neon khi deploy; Redis tùy chọn**
   - Ưu: Môi trường dev và test tách biệt hoàn toàn nhờ Docker, chạy transaction ACID đầy đủ; Redis hỗ trợ cache/rate-limit và dự phòng cho BullMQ khi xử lý tác vụ AI/tái dựng phòng bất đồng bộ ở Phase 3, nhưng hệ thống vẫn chạy bình thường khi tắt Redis.
   - Nhược: Cần cài Docker local khi phát triển; lúc deploy cần chốt một trong hai nhà cung cấp Supabase hoặc Neon.
2. **PostgreSQL trên Supabase dùng trực tiếp cả dev & deploy (theo preset)**
   - Ưu: Không cần chạy Docker trên máy.
   - Nhược: Chạy test tự động dễ tạo dữ liệu rác trên DB chung và phụ thuộc mạng khi dev.
3. **PostgreSQL không kèm Redis**
   - Ưu: Giảm một thành phần hạ tầng lúc đầu.
   - Nhược: Thiếu nền tảng sẵn sàng cho queue tác vụ nặng ở Phase 3.

## Quyết định

Chọn **PostgreSQL** (Docker local kèm DB test riêng khi phát triển; **Supabase hoặc Neon** khi deploy) và **Redis tùy chọn** (cho rate limit, cache, và dự phòng queue BullMQ ở Phase 3; tắt được nếu không cấu hình `REDIS_URL`).

## Hệ quả

- **Được:** Test BE chạy sạch trên DB test riêng, đảm bảo tính toàn vẹn dữ liệu giao dịch và sẵn đường mở rộng queue cho Phase 3.
- **Mất hoặc rủi ro:** Cần đồng bộ cấu hình Docker Compose ở giai đoạn setup dự án và chọn giữa Supabase vs Neon trước khi deploy.
- **Việc phải làm theo:** Cập nhật `STACK.md` và ghi chú việc chọn Supabase vs Neon vào mục Chưa chốt.
