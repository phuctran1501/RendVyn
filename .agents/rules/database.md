---
trigger: glob
globs: "BE_*/prisma/**, BE_*/src/repositories/**, BE_*/src/config/database*"
description: Quy ước CSDL gồm DB dùng chung, quyền sửa schema, migration và cách viết repository.
---

# Quy ước CSDL

Nguồn chuẩn: `docs/database/database-design.md`. Giá trị enum: `docs/business/enum.md`.

## Việc bị cấm và việc phải xin phép

- **Cấm:** `prisma migrate reset`, seed lại, `prisma db push`, xóa dữ liệu hàng loạt trên DB dùng chung.
- **Chỉ người được ghi trong `database-design.md` mục 2** được sửa `schema.prisma` và chạy migration. Agent không tự sửa schema, kể cả khi người dùng là người đó, mà phải hỏi trước từng lần.
- Cần đổi schema: đề xuất thay đổi kèm lý do và ảnh hưởng, chờ duyệt.
- Không đọc, in, sửa biến kết nối DB trong `.env`.

## Schema

- Theo quy ước ở `database-design.md` mục 1: tên model, tên trường, khóa, thời gian, tiền.
- Trạng thái dùng enum, giá trị khớp `enum.md`. Thêm giá trị enum thì cập nhật `enum.md` cùng lúc.
- Dữ liệu đã phát sinh quan hệ thì ẩn bằng trạng thái, không xóa cứng.

## Repository

- Chỉ chứa lệnh Prisma, không có nghiệp vụ.
- `select` đúng trường cần. Không trả trường nhạy cảm như mật khẩu băm, token.
- Danh sách luôn phân trang. Không `findMany` không giới hạn trên bảng có thể lớn.
- Không truy vấn trong vòng lặp. Gộp bằng `include`, `in` hoặc truy vấn một lần.
- Lọc theo trạng thái hiển thị khi lấy dữ liệu công khai.

## Sau khi schema đổi

- Người chạy migration báo cả nhóm.
- Mọi người chạy lại lệnh generate Prisma Client.
