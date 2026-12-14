---
name: architecture
description: Soạn nháp kiến trúc từ các tài liệu nghiệp vụ và STACK.md đã duyệt, gồm danh sách module, phân tầng, luồng chính, sơ đồ quan hệ CSDL, quy ước API và khung api-spec, rồi đưa người dùng duyệt từng phần. Dùng khi người dùng gõ /architecture, muốn thiết kế kiến trúc, chia module, vẽ ERD, hoặc làm tiếp giai đoạn 3.
argument-hint: "[phần muốn làm: module, luong, erd, api, nfr]"
---

# Architecture: thiết kế kiến trúc

Khác với `/kickoff` và `/tech-decision`, ở giai đoạn này phần lớn nội dung **suy ra được** từ những gì đã chốt. Bạn soạn nháp, người dùng duyệt. Nhưng mọi thứ bạn viết phải truy được về một nguồn: quy tắc BR, enum, vai trò, user story hoặc dòng trong `STACK.md`.

## Nguyên tắc

- **Không thêm nghiệp vụ.** Thấy thiếu quy tắc để thiết kế tiếp, ví dụ chưa rõ hủy đơn có hoàn tiền không, thì hỏi người dùng và ghi vào "Chưa chốt" của `business-rules.md`. Không tự quyết trong tài liệu kiến trúc.
- **Không thêm công nghệ.** Chỉ dùng thứ có trong `STACK.md`. Cần thêm thì đề xuất ADR mới qua `/adr`.
- **Soạn từng phần, duyệt từng phần.** Mỗi phần soạn xong thì tóm tắt và hỏi người dùng trước khi sang phần sau.
- **Đơn giản trước.** Quy mô đồ án thì không đề xuất microservices, message queue, CQRS, event sourcing trừ khi nghiệp vụ thật sự cần và người dùng đồng ý.
- **Giữ `status: draft`.** Chỉ người dùng được duyệt.
- Viết tiếng Việt có dấu.

## Bước 0: Kiểm tra đầu vào

Đọc `PRODUCT.md`, `docs/business/business-rules.md`, `docs/business/enum.md`, `docs/architecture/rbac-matrix.md`, `docs/requirements/user-stories.md`, `STACK.md`.

- File nào còn `status: draft` thì báo người dùng. Người dùng vẫn muốn làm tiếp thì ghi chú vào "Chưa chốt" của `system-architecture.md` là kiến trúc dựa trên tài liệu chưa duyệt.
- `STACK.md` còn trống thì dừng, đề nghị chạy `/tech-decision` trước.
- Có tham số thì nhảy tới phần tương ứng.

## Các phần

### Phần 1: Danh sách module → `system-architecture.md` mục 3

1. Gom thực thể trong `enum.md` và nhóm quy tắc trong `business-rules.md` thành module. Một module sở hữu một nhóm bảng và một nhóm quy tắc.
2. Mỗi module ghi: trách nhiệm, bảng sở hữu, module khác nó gọi, mã BR liên quan.
3. Kiểm tra: mỗi user story P0 rơi vào ít nhất một module; không có phụ thuộc vòng; module thông báo, upload, AI là module phụ trợ được gọi chứ không gọi ngược.

### Phần 2: Phân tầng và quy tắc kỹ thuật → mục 2, 5, 6, 7, 8

- Lấy phân tầng từ `STACK.md` mục "Hệ quả cho các giai đoạn sau" hoặc từ preset trong `docs/techs/presets/`.
- Xác thực và phân quyền lấy từ lựa chọn xác thực trong `STACK.md` và `rbac-matrix.md`.
- Tích hợp ngoài: mỗi dịch vụ ghi phương án khi lỗi. Dịch vụ chưa có phương án khi lỗi thì hỏi.
- Thao tác ghi nhiều bảng trong `business-rules.md` thì đánh dấu phải bọc transaction.

### Phần 3: Luồng chính → mục 4 và mục 1

- Vẽ sơ đồ container ở mục 1.
- Chọn 2 đến 5 luồng quan trọng nhất: có tiền, có duyệt nhiều bước, có dịch vụ ngoài, có transaction. Mỗi luồng một `sequenceDiagram`.
- Đưa danh sách luồng cho người dùng chọn trước khi vẽ.

### Phần 4: CSDL → `docs/database/database-design.md`

1. Hỏi người dùng các điểm còn trống ở mục 2: ai được chạy migration, DB dùng chung hay riêng. Hỏi thêm kiểu khóa chính nếu chưa chốt.
2. Vẽ `erDiagram` từ thực thể và quan hệ suy ra từ quy tắc.
3. Viết từ điển dữ liệu cho từng model. Trường trạng thái dùng đúng enum trong `enum.md`.
4. Không viết `schema.prisma` hay file SQL. Schema thật được viết khi có code, bởi người được phép.

### Phần 5: API → `docs/api-spec/`

1. Rà `api-conventions.md` với `STACK.md`. Chỗ nào lệch thì đưa người dùng chọn.
2. Trong `api-spec.md`: tạo mục lục và một mục cho mỗi module, mỗi mục có bảng tóm tắt endpoint suy ra từ user story. Chưa cần viết chi tiết body và lỗi; `/new-module` sẽ viết chi tiết khi làm từng module.

### Phần 6: Yêu cầu phi chức năng → `non-functional-requirements.md`

Hỏi người dùng mục tiêu cho từng nhóm. Người dùng chưa có con số thì để trong "Chưa chốt", không tự đặt.

## Kết thúc

1. Kiểm tra chéo:
   - Module ở mục 3 khớp mục lục `api-spec.md`.
   - Bảng trong từ điển dữ liệu đều có module sở hữu.
   - Trạng thái trong ERD và từ điển khớp `enum.md`.
   - Quyền trong bảng endpoint khớp `rbac-matrix.md`.
2. Báo cáo ngắn: số module, số luồng đã vẽ, số model, số endpoint đã liệt kê, toàn bộ mục "Chưa chốt" phát sinh.
3. Gợi ý người dùng chạy `/challenge architecture` để phản biện kiến trúc và truy vết từ quy tắc nghiệp vụ tới endpoint, bảng dữ liệu trước khi duyệt.
4. Nhắc người dùng đọc lại và tự duyệt `system-architecture.md`, `database-design.md`, `api-conventions.md`, `api-spec.md`, `non-functional-requirements.md`.
5. Bước tiếp theo là giai đoạn 4, hệ thống agent. Xem `KIT.md`.
