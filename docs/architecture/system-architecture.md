---
status: draft
updated: 2026-12-08
---

# Kiến trúc hệ thống

Mô tả hệ thống được ghép từ những phần nào, mỗi phần làm gì và nói chuyện với nhau ra sao. Công nghệ lấy từ [STACK.md](../../STACK.md), nghiệp vụ lấy từ [business-rules.md](../business/business-rules.md), quyền lấy từ [rbac-matrix.md](rbac-matrix.md). Quy ước API ở [api-conventions.md](../api-spec/api-conventions.md), CSDL ở [database-design.md](../database/database-design.md).

<!--
Hướng dẫn điền:
- Chạy /architecture để agent soạn nháp từ các tài liệu đã duyệt, hoặc tự điền.
- Mỗi module ở mục 3 phải có mục tương ứng trong docs/api-spec/api-spec.md.
- Sơ đồ dùng Mermaid, mẫu cú pháp ở docs/diagrams/mermaid-templates.md.
- Giai đoạn 4 rút gọn mục 2, 3, 6 thành .agents/rules/backend.md và frontend.md.
-->

## 1. Tổng quan

<!-- Sơ đồ container: trình duyệt, FE, BE, CSDL, dịch vụ ngoài như email, lưu file, AI. Ghi nơi deploy của từng phần. -->

```mermaid
flowchart LR
  user([Người dùng]) --> fe[Frontend]
  fe -->|HTTPS JSON| be[Backend API]
  be --> db[(CSDL)]
```

## 2. Phân tầng Backend

<!-- Lấy từ STACK.md mục "Hệ quả cho các giai đoạn sau". Ghi rõ mỗi tầng được làm gì và không được làm gì. -->

| Tầng | File | Được làm | Không được làm |
| --- | --- | --- | --- |
| | | | |

**Quy tắc phụ thuộc:** _Chưa điền._ <!-- Tầng nào được gọi tầng nào, service có được gọi service khác không, cách tránh phụ thuộc vòng. -->

## 3. Danh sách module

<!-- Mỗi module một dòng. Tên module dùng trong URL /api/<module> và tên file. Cột Quy tắc ghi mã BR liên quan. -->

| Module | Trách nhiệm | Bảng sở hữu | Gọi module khác | Quy tắc |
| --- | --- | --- | --- | --- |
| | | | | |

## 4. Luồng chính

<!-- Mỗi luồng quan trọng một sơ đồ sequence: luồng có tiền, có nhiều bước duyệt, có gọi dịch vụ ngoài, có transaction. -->

_Chưa điền._

## 5. Xác thực và phân quyền

<!-- Token gì, sống bao lâu, lưu ở đâu, refresh thế nào; middleware nào kiểm tra vai trò, quyền chức năng, quyền sở hữu. -->

_Chưa điền._

## 6. Frontend

<!-- Nhóm trang theo vai trò, layout, guard bảo vệ route, cách lưu trạng thái đăng nhập, cách gọi API. -->

_Chưa điền._

## 7. Tích hợp bên ngoài

<!-- Mỗi dịch vụ ngoài một dòng: dùng làm gì, cấu hình qua biến nào, lỗi hoặc hết giờ thì hệ thống làm gì. -->

| Dịch vụ | Dùng cho | Biến môi trường | Khi lỗi |
| --- | --- | --- | --- |
| | | | |

## 8. Xử lý lỗi, log, giao dịch

<!-- Lỗi nghiệp vụ ném thế nào, lỗi lạ trả gì, log gắn request id không, thao tác nào phải bọc transaction, việc phụ nào không được làm hỏng việc chính. -->

_Chưa điền._

## Chưa chốt

_Chưa có._
