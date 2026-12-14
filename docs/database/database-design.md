---
status: draft
updated: 2026-12-08
---

# Thiết kế cơ sở dữ liệu

Quy ước schema, quy trình migration, sơ đồ quan hệ và từ điển dữ liệu. Giá trị enum ở [enum.md](../business/enum.md). Module nào sở hữu bảng nào ở [system-architecture.md](../architecture/system-architecture.md) mục 3.

Quy ước mặc định dưới đây lấy theo preset Prisma + PostgreSQL. Không dùng preset thì sửa cho khớp `STACK.md` trước khi duyệt.

## 1. Quy ước schema

| Thứ | Quy ước |
| --- | --- |
| Tên model | PascalCase số ít: `Course`, `CourseRegistration` |
| Tên trường | camelCase: `createdAt`, `studentId` |
| Khóa chính | `id`, kiểu chốt ở mục "Chưa chốt" nếu chưa quyết |
| Khóa ngoại | `<tênModelSốÍt>Id`, có `@relation` rõ ràng |
| Thời gian | Mọi model có `createdAt` và `updatedAt`, lưu UTC |
| Trạng thái | Dùng enum khai báo trong schema, giá trị khớp `enum.md` |
| Tiền | Số nguyên theo đơn vị nhỏ nhất, ví dụ VND không có phần lẻ; không dùng số thực |
| Xóa | Dữ liệu đã phát sinh quan hệ thì **ẩn bằng trạng thái**, không xóa cứng |
| Chỉ mục | Đánh trên khóa ngoại và trường hay lọc; ràng buộc duy nhất cho dữ liệu không được trùng |

## 2. Quy trình migration

- **Người được sửa schema và chạy migration:** _Chưa điền._ Người khác cần đổi schema thì đề xuất, không tự sửa.
- **CSDL dùng chung cả nhóm hay mỗi người một bản:** _Chưa điền._
- Nếu dùng chung: **cấm** reset, cấm seed lại, cấm `db push` lên DB chung. Chạy migration xong phải báo cả nhóm để mọi người generate lại client.
- Mỗi migration một mục đích, đặt tên mô tả việc thay đổi.
- Thêm cột vào bảng đã có dữ liệu thì cho phép rỗng hoặc có giá trị mặc định.
- Đổi tên hoặc bỏ cột đang dùng: thêm cột mới, chuyển dữ liệu, cập nhật code, rồi mới bỏ cột cũ ở migration sau.
- Agent không tự chạy migration, kể cả trên DB local, khi chưa được người dùng đồng ý.

## 3. Sơ đồ quan hệ

<!-- Vẽ erDiagram cho toàn bộ model, chỉ cần khóa chính, khóa ngoại và trường quan trọng. Mẫu cú pháp ở docs/diagrams/mermaid-templates.md. -->

```mermaid
erDiagram
  MODEL_A ||--o{ MODEL_B : "có"
```

## 4. Từ điển dữ liệu

<!-- Mỗi model một mục cấp 3: model thuộc module nào, ý nghĩa, các trường. Trường hiển nhiên như createdAt không cần mô tả. -->

### Mẫu một model

<!-- Xóa mục mẫu này khi đã có model thật. -->

**<TênModel>** thuộc module `<module>`: <ý nghĩa>.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | | PK | |

## 5. Dữ liệu mẫu

<!-- Seed tạo những gì: tài khoản admin đầu tiên, danh mục mặc định, dữ liệu demo. Tài khoản demo ghi ở SETUP.md, không ghi mật khẩu thật ở đây. -->

_Chưa điền._

## Chưa chốt

_Chưa có._
