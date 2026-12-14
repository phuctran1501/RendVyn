---
name: new-module
description: Tạo một module backend mới theo đúng kiến trúc đã chốt, đi theo thứ tự viết đặc tả API trước, người dùng duyệt, rồi mới tạo code các tầng, gắn route, tạo file API phía frontend và kiểm tra. Dùng khi người dùng gõ /new-module hoặc muốn thêm một module, một nhóm endpoint mới.
argument-hint: "<tên module>"
---

# New module: thêm một module theo đúng kiến trúc

Thứ tự bắt buộc: **đặc tả → duyệt → code → kiểm tra → cập nhật tài liệu**. Không viết code trước khi đặc tả được duyệt.

## Bước 0: Kiểm tra đầu vào

1. Đọc `STACK.md`, `docs/architecture/system-architecture.md`, `docs/api-spec/api-conventions.md`, `docs/business/business-rules.md`, `docs/business/enum.md`, `docs/architecture/rbac-matrix.md`.
2. Dừng và báo người dùng nếu:
   - `STACK.md` hoặc `system-architecture.md` chưa `approved`.
   - Module chưa có trong `system-architecture.md` mục 3. Đề nghị bổ sung vào kiến trúc trước, không tự thêm.
   - Module cần bảng chưa có trong schema. Người được phép sửa schema ghi ở `docs/database/database-design.md` mục 2. Không tự sửa schema, không chạy migration.
3. Nếu `graphify-out/graph.json` tồn tại, dùng `graphify query` để tìm một module có sẵn gần giống làm mẫu, rồi đọc đúng các file của module mẫu đó.

## Bước 1: Viết đặc tả trong `docs/api-spec/api-spec.md`

1. Viết mục của module theo mẫu trong file: bảng tóm tắt, rồi chi tiết từng endpoint gồm quyền, quy tắc BR, body, query, response, lỗi.
2. Endpoint suy ra từ user story và quy tắc BR. Quy tắc còn "Chưa chốt" thì hỏi, không tự quyết.
3. Đưa đặc tả cho người dùng duyệt. **Chỉ sang Bước 2 khi người dùng đồng ý.**

## Bước 2: Tạo code backend

Theo phân tầng ở `system-architecture.md` mục 2. Với preset React + Express + Prisma:

| Thứ tự | File | Nội dung |
| --- | --- | --- |
| 1 | `validators/<module>Validator.js` | Schema zod cho body, query, params của từng endpoint |
| 2 | `repositories/<module>Repository.js` | Chỉ lệnh Prisma, `select` đúng trường cần, không có nghiệp vụ |
| 3 | `services/<module>Service.js` | Toàn bộ nghiệp vụ, kiểm tra quyền sở hữu, ném `AppError`, mở transaction khi ghi nhiều bảng |
| 4 | `controllers/<module>Controller.js` | Nhận request, gọi service, trả response theo quy ước, không có nghiệp vụ |
| 5 | `routes/<module>Routes.js` | Gắn URL, middleware xác thực, phân quyền, validate |
| 6 | `app.js` | Thêm **đúng một dòng** mount `/api/<module>`, không đụng dòng khác |

- Bám đúng cách viết của module mẫu tìm được ở Bước 0. Dùng tiện ích có sẵn, không viết lại.
- Không thêm thư viện ngoài `STACK.md` mục "Thư viện được phép".
- Comment viết tiếng Việt có dấu, chỉ khi giải thích lý do không hiển nhiên.

## Bước 3: Tạo file API phía frontend

Chỉ khi người dùng muốn làm luôn phần FE hoặc nhiệm vụ gồm cả FE:

- Tạo `src/api/<module>Api.js` export object `<module>Api`, mỗi endpoint một hàm gọi qua `axiosClient`.
- Thêm hằng số trạng thái mới vào `src/constants/` cho khớp `enum.md`.
- Không tạo trang. Trang mới dùng `/page-spec` ở giai đoạn 5.

## Bước 4: Kiểm tra

- Chạy lệnh kiểm tra ghi trong `STACK.md` hoặc `.agents/rules/testing.md`: lint, build, test liên quan.
- Bật server được thì gọi thử từng endpoint, gồm cả trường hợp bị chặn: chưa đăng nhập, sai quyền, sai trạng thái.
- Báo trung thực đã chạy gì, kết quả gì. Không chạy được thì nói rõ lý do.

## Bước 5: Cập nhật tài liệu

- `api-spec.md`: sửa lại nếu code thực tế khác đặc tả đã duyệt, và báo người dùng chỗ khác.
- `enum.md`: thêm giá trị mới nếu có.
- Chạy `graphify update .` nếu có graphify.

## Kết thúc

Báo: danh sách file đã tạo hoặc sửa, endpoint đã có, đã kiểm tra những gì, việc còn lại. Gợi ý commit message tiếng Anh theo Conventional Commits, không tự commit.
