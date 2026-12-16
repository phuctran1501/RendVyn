---
status: proposed
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0004: Dùng NestJS, Prisma 6 và OpenAPI/Markdown cho Backend

## Bối cảnh

RENDVYN hướng tới portfolio Backend Developer với nhiều module nghiệp vụ chặt chẽ (tồn kho `reservedStock`, tách đơn đa shop, thanh toán, hoàn tiền, phân quyền RBAC 4 vai trò). Backend cần kiến trúc chuẩn mực, dễ mở rộng, dễ viết unit/integration test và có tài liệu API rõ ràng.

## Các phương án

1. **NestJS + Prisma 6 + `class-validator`/`class-transformer` + `@nestjs/swagger`**
   - Ưu: Kiến trúc module và Dependency Injection chuẩn doanh nghiệp, tích hợp sẵn Guard/Pipe/Interceptor/Swagger, dùng mặc định Jest + Supertest rất hợp với mục tiêu Backend Developer.
   - Nhược: Nhiều boilerplate hơn Express, cần điều chỉnh quy ước phân tầng trong preset vốn viết cho Express.
2. **Express 5 + Prisma 6 (theo preset)**
   - Ưu: Gọn nhẹ, đúng sẵn cấu trúc của template ban đầu.
   - Nhược: Tự tổ chức DI, validation pipe và tài liệu Swagger thủ công, ít thể hiện cấu trúc chuẩn doanh nghiệp khi dùng cho portfolio BE.
3. **Fastify + Prisma 6**
   - Ưu: Hiệu năng HTTP cao, validation theo JSON Schema.
   - Nhược: Hệ sinh thái plugin và tài liệu quen thuộc ít phổ biến hơn NestJS/Express ở môi trường thực tập.

## Quyết định

Chọn **NestJS trên Node.js LTS** kết hợp **Prisma 6**, `class-validator` + `class-transformer` để validate DTO, và `@nestjs/swagger` phục vụ giao diện thử nghiệm API khi dev song song với nguồn chuẩn `docs/api-spec/api-spec.md`.

## Hệ quả

- **Được:** Kiến trúc backend có cấu trúc module rõ ràng, dễ kiểm thử, chuẩn bị tốt cho phỏng vấn/thực tập Backend Developer.
- **Mất hoặc rủi ro:** Cấu trúc file và decorator khác với preset Express ban đầu.
- **Việc phải làm theo:** Cập nhật `STACK.md`; áp dụng phân tầng 4 lớp Pragmatic Clean Architecture + CQRS theo [ADR-0011](0011-clean-architecture-and-cqrs.md) và điều chỉnh `.agents/rules/backend.md` ở Giai đoạn 4.
