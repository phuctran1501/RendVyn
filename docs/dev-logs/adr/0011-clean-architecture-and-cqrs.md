---
status: accepted
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0011: Áp dụng Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`) cho Backend

## Bối cảnh

RENDVYN phục vụ đồ án thực tập doanh nghiệp và portfolio vị trí Backend Developer. Hệ thống có nhiều luồng ghi phức tạp yêu cầu giao dịch nguyên tử (đặt hàng tách đơn đa nhà bán hàng, giữ chỗ `reservedStock`, xử lý webhook Stripe, trả hàng và hoàn tiền từng phần) song song với các luồng đọc/truy vấn nhiều điều kiện (tìm kiếm sản phẩm, báo cáo doanh thu `SELLER`/`ADMIN`, badge đếm Dashboard). Ngoài ra, các nghiệp vụ phụ như tạo thông báo trên chuông, đẩy Socket.IO và gửi email phải tách khỏi transaction chính và tránh phụ thuộc vòng giữa các module.

## Các phương án

1. **Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`) trên cùng một PostgreSQL**
   - Ưu: Chia rõ 4 lớp (`domain`, `application`, `infrastructure`, `presentation`); tách riêng `CommandHandler` (ghi + `prisma.$transaction`) và `QueryHandler` (đọc tối ưu); dùng `EventBus` cho việc phụ ngoài transaction và giao tiếp lỏng giữa các module; vẫn dùng một CSDL PostgreSQL duy nhất nên gọn cho dự án 1 người.
   - Nhược: Tạo nhiều file hơn so với mô hình service/repository truyền thống, đòi hỏi thống nhất mẫu thư mục rõ ràng.
2. **Phân tầng 4 lớp truyền thống (`controller / service / repository / dto`) không dùng CQRS**
   - Ưu: Ít file boilerplate hơn, quen thuộc theo preset ban đầu.
   - Nhược: Service dễ phình to khi vừa gánh logic ghi giao dịch vừa gánh logic truy vấn báo cáo phức tạp, và dễ phát sinh gọi chéo giữa các service.
3. **Full CQRS tách Read DB vật lý + Event Sourcing**
   - Ưu: Tối ưu khả năng mở rộng đọc/ghi độc lập ở quy mô cực lớn.
   - Nhược: Quá tải hạ tầng, phức tạp đồng bộ eventual consistency, không phù hợp quy mô đồ án cá nhân.

## Quyết định

Chọn **Pragmatic Clean Architecture + CQRS** sử dụng gói chính thức **`@nestjs/cqrs`** (`CommandBus`, `QueryBus`, `EventBus`) trên cùng một CSDL PostgreSQL (không dùng Event Sourcing và không tách Read DB vật lý).

## Hệ quả

- **Được:** Tách bạch luồng đọc và ghi, lớp `domain/` không phụ thuộc Prisma hay NestJS nên dễ kiểm thử logic cốt lõi, `EventBus` giúp tách sạch việc phụ (chuông, Socket.IO, email) ra ngoài `prisma.$transaction` và loại bỏ phụ thuộc vòng.
- **Mất hoặc rủi ro:** Số lượng file mỗi module tăng lên (`domain/`, `application/commands|queries|events|dto/`, `infrastructure/`, `presentation/`), cần quy định rõ cấu trúc mẫu để tránh viết thừa lớp không cần thiết cho CRUD đơn giản.
- **Việc phải làm theo:** Bổ sung `@nestjs/cqrs` vào `STACK.md`; mô tả đầy đủ 4 lớp, quy tắc phụ thuộc và 19 module trong `docs/architecture/system-architecture.md`; cập nhật quy tắc phân tầng trong `.agents/rules/backend.md` ở Giai đoạn 4.
