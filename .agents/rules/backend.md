---
trigger: glob
globs: "BE_*/**"
description: Quy ước backend gồm phân tầng, response, lỗi, validate, transaction, upload và gọi AI.
---

# Quy ước backend

Công nghệ và thư viện được phép: `STACK.md`. Phân tầng và danh sách module: `docs/architecture/system-architecture.md`. Quy ước API: `docs/api-spec/api-conventions.md`. Phân quyền và dữ liệu nhạy cảm: rule `security.md`. Schema và migration: rule `database.md`.

Quy ước dưới đây là của preset React + Express + Prisma. Dự án không dùng preset thì sửa theo `system-architecture.md` mục 2.

## Phân tầng

| Tầng | File | Được làm | Không được làm |
| --- | --- | --- | --- |
| Route | `routes/<module>Routes.js` | Gắn URL, xác thực, phân quyền, `validate` | Nghiệp vụ |
| Controller | `controllers/<module>Controller.js` | Nhận request, gọi service, trả response | Nghiệp vụ, gọi Prisma |
| Service | `services/<module>Service.js` | Toàn bộ nghiệp vụ, kiểm tra quyền sở hữu, ném `AppError`, mở transaction | Đọc `req`, `res` |
| Repository | `repositories/<module>Repository.js` | Chỉ lệnh Prisma | Nghiệp vụ |
| Validator | `validators/<module>Validator.js` | Schema zod cho body, query, params | |

- Route → Controller → Service → Repository. Service được gọi service khác, không được phụ thuộc vòng. Cần dùng chung thì tách ra `utils/`.
- Chỉ repository import Prisma client. Ngoại lệ duy nhất: service mở `prisma.$transaction`.
- Mount route trong `app.js` dạng `/api/<module>`. Thêm đúng một dòng, không đụng dòng của người khác.
- Tên file camelCase kèm hậu tố tầng. Tên biến, hàm tiếng Anh. Thông báo trả người dùng tiếng Việt có dấu.

## Response và lỗi

- Mọi response theo `api-conventions.md`: `{ success, message, data }`. Danh sách trả `data.items` và `data.pagination`.
- Lỗi nghiệp vụ: `throw new AppError("thông báo", status)`. Không `res.status(...)` rải rác trong service.
- Middleware xử lý lỗi ánh xạ lỗi Prisma: trùng khóa duy nhất `409`, sai khóa ngoại `400`, không tìm thấy `404`. Lỗi lạ trả `500` kèm request id, không lộ stack trace.
- Endpoint mới phải có trong `docs/api-spec/api-spec.md` trước khi tính là xong.

## Validate

- Mọi body, query, params đi qua `validate(schema)` ở route.
- Không tin dữ liệu từ client cho những gì BE tự biết: `userId` lấy từ token, giá tiền lấy từ DB, trạng thái do service quyết.

## Transaction và việc phụ

- Ghi nhiều bảng trong một nghiệp vụ thì bọc `prisma.$transaction`.
- Kiểm tra rồi ghi, ví dụ còn lượt dùng mã giảm giá, thì làm trong transaction hoặc bằng `updateMany` có điều kiện để tránh tranh chấp.
- Gửi thông báo, email, gọi AI nằm **ngoài** transaction. Việc phụ lỗi không được làm hỏng nghiệp vụ chính: bắt lỗi và ghi log.

## Upload và dịch vụ ngoài

- Upload qua middleware có sẵn, giới hạn định dạng và dung lượng theo `api-spec.md`.
- File riêng tư không phục vụ công khai, chỉ đọc qua API có kiểm tra quyền.
- Gọi AI qua lớp `config/ai.js`, có timeout. Lỗi hoặc hết giờ thì trả câu dự phòng, không để request treo.

## Tiện ích có sẵn

<!-- Điền khi đã có code: tên file và cách dùng của các tiện ích chung, để agent không viết lại. Ví dụ AppError, response, pagination, validate, upload, storage, notification. -->

_Chưa có._
