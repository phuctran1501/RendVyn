---
trigger: glob
globs: "BE_*/prisma/**, BE_*/src/**/infrastructure/persistence/**, BE_*/src/infrastructure/prisma/**"
description: Quy ước CSDL PostgreSQL + Prisma 6 gồm tách môi trường, quyền sửa schema, migration và cách viết Repository.
---

# Quy ước CSDL

Nguồn chuẩn: `docs/database/database-design.md`. Giá trị enum: `docs/business/enum.md`. Quyền sở hữu bảng theo module: `docs/architecture/system-architecture.md` mục 3.

## Việc bị cấm và việc phải xin phép

- **Cấm:** `prisma migrate reset`, seed lại đè dữ liệu, `prisma db push`, xóa dữ liệu hàng loạt trên DB production (Supabase/Neon).
- **Chỉ Owner (chủ dự án)** được sửa `schema.prisma` và chạy migration. Agent không tự sửa schema hay tự chạy migration (kể cả trên DB local) khi chưa được người dùng đồng ý.
- Môi trường chạy tách biệt 3 DB: **Docker local dev DB**, **Docker local test DB** (`TEST_DATABASE_URL` riêng cho Jest + Supertest), và **DB production**.
- Cần đổi schema: đề xuất thay đổi kèm lý do và ảnh hưởng, chờ duyệt. Trước khi `prisma migrate deploy` trên production phải sao lưu snapshot; nếu lỗi thì khôi phục từ bản sao lưu hoặc tạo migration tiến tới (*forward-fix*) kèm `prisma migrate resolve`.
- Không đọc, in, sửa biến kết nối DB (`DATABASE_URL`, `TEST_DATABASE_URL`) trong `.env`.

## Schema

- Theo quy ước ở `docs/database/database-design.md` mục 1:
  - Khóa chính `id` dùng **UUID** (`@default(uuid())`).
  - Tiền tệ `VND` dùng số nguyên (`Int` hoặc `BigInt`), tuyệt đối không dùng `Float`.
  - Thời gian dùng `DateTime` lưu chuẩn `UTC` (`timestamptz`).
  - Kích thước vật lý nội thất/phòng dùng đơn vị thống nhất `cm` (số nguyên).
- Trạng thái dùng enum khai báo trong `schema.prisma`, giá trị khớp 100% `docs/business/enum.md`. Không lưu trạng thái suy ra động (ví dụ `OUT_OF_STOCK`) thành cột tĩnh.
- Dữ liệu đã phát sinh quan hệ thì **ẩn bằng trạng thái** hoặc `deletedAt`, không xóa cứng.
- Giữ các ràng buộc bất biến: `Unique(customerId, idempotencyKey, shopId)` trên `Order`, `ProcessedWebhookEvent.providerEventId` unique, `Unique(cartId, variantId)` trên `CartItem`, `OrderItem.orderItemId` unique trên `Review`, `totalStock >= 0`, `reservedStock >= 0`.

## Repository (`infrastructure/persistence/`)

- Mỗi Repository triển khai interface đặt trong lớp `domain/repositories/` của đúng module sở hữu bảng đó; không để hai module cùng ghi trực tiếp vào một bảng nếu chưa thống nhất rõ quyền sở hữu.
- Chỉ chứa lệnh Prisma, không chứa logic nghiệp vụ `BR-*` hay kiểm tra quyền RBAC.
- Hỗ trợ nhận tham số `tx?: Prisma.TransactionClient` để chạy bên trong `prisma.$transaction` do `CommandHandler` mở.
- `select` đúng trường cần; không trả trường nhạy cảm (`passwordHash`, `tokenHash`, `codeHash`, đường dẫn ảnh quét phòng riêng tư của người khác).
- Danh sách luôn phân trang; không `findMany` không giới hạn trên bảng có thể lớn.
- Không truy vấn trong vòng lặp (N+1); gộp bằng `include`, `in` hoặc truy vấn một lần.
- Lọc theo trạng thái hiển thị (`ACTIVE`, `APPROVED`, `VISIBLE`) khi lấy dữ liệu công khai.

## Sau khi schema đổi

- Owner chạy migration và thông báo cập nhật.
- Chạy lại `pnpm exec prisma generate` để đồng bộ Prisma Client và kiểu TypeScript.
