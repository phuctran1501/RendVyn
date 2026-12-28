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

## Bước 2: Tạo code backend (`BE_RendVyn/`)

Theo phân tầng **Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`)** trong `system-architecture.md` mục 2 và `.agents/rules/backend.md`:

| Thứ tự | File trong `BE_RendVyn/src/modules/<module>/` | Nội dung |
| --- | --- | --- |
| 1 | `domain/<module>.constants.ts`, `<module>.errors.ts`, `*.repository.interface.ts` | Hằng số, mã lỗi `DomainError`, port thuần TS (không import `@prisma/*` hay `@nestjs/*`) |
| 2 | `infrastructure/prisma-*.repository.ts`, adapters | Truy vấn Prisma (`select` tường minh, tránh N+1, hỗ trợ `TransactionContext`) |
| 3 | `application/commands/`, `queries/`, `events/` | Tách ghi (`CommandHandler` bọc `IUnitOfWork`) và đọc (`QueryHandler`); việc phụ qua `EventBus` sau khi commit |
| 4 | `presentation/dto/*.dto.ts`, `*.controller.ts` | Validate bằng `class-validator`, Swagger, gắn `JwtAuthGuard`/`RolesGuard`/`@Roles()`, gọi `CommandBus`/`QueryBus` |
| 5 | `<module>.module.ts` & `src/app.module.ts` | Đăng ký handler/provider và gắn `<Module>Module` vào `AppModule` (thêm đúng dòng import/module) |

- Bám đúng cách viết của module mẫu tìm được ở Bước 0. Dùng tiện ích có sẵn (`DomainError`, `IUnitOfWork`, `JwtAuthGuard`, `RolesGuard`, `UuidParamPipe`, `@ResponseMessage()`).
- Không thêm thư viện ngoài `STACK.md` mục "Thư viện được phép".
- Comment viết tiếng Việt có dấu, chỉ khi giải thích lý do không hiển nhiên.

## Bước 3: Tạo file API phía frontend (`FE_RendVyn/`)

Chỉ khi người dùng muốn làm luôn phần FE hoặc nhiệm vụ gồm cả FE:

- Tạo `FE_RendVyn/src/api/<module>Api.ts` export object `<module>Api`, mỗi endpoint một hàm gọi qua `axiosClient`.
- Thêm hằng số trạng thái/lỗi mới vào `FE_RendVyn/src/constants/` và `src/lib/api-error.ts` cho khớp `enum.md` và BE.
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
