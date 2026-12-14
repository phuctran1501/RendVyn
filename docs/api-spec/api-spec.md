---
status: draft
updated: 2026-12-08
---

# Đặc tả API

Nguồn chuẩn cho mọi endpoint. Quy ước chung ở [api-conventions.md](api-conventions.md). Giá trị enum ở [enum.md](../business/enum.md). Quyền ở [rbac-matrix.md](../architecture/rbac-matrix.md).

**Endpoint chưa có trong file này thì chưa tính là xong.** FE chỉ gọi endpoint đã có ở đây.

<!--
Hướng dẫn điền:
- Mỗi module một mục cấp 2, theo thứ tự trong docs/architecture/system-architecture.md mục 3.
- Đầu mỗi module là bảng tóm tắt, sau đó chi tiết từng endpoint.
- Cột Quyền ghi vai trò, quyền chức năng, và "chủ sở hữu" nếu phải kiểm tra quyền sở hữu.
- Mục Lỗi liệt kê mọi lỗi nghiệp vụ có thể trả, kèm mã HTTP và câu thông báo.
- Ghi mã quy tắc BR mà endpoint thực thi.
- Skill /new-module viết mục này trước khi viết code.
-->

## Mục lục

_Chưa có module._

## Mẫu một module

<!-- Xóa mục mẫu này khi đã có module thật. -->

### <module>

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/<module>` | Danh sách | |
| `POST` | `/api/<module>` | Tạo mới | |

#### `POST /api/<module>`

- **Quyền:** <vai trò>, <quyền chức năng nếu có>
- **Quy tắc:** BR-<NHÓM>-<số>

Body:

| Trường | Kiểu | Bắt buộc | Ràng buộc |
| --- | --- | :---: | --- |
| | | | |

Response `201`:

```json
{ "success": true, "message": "", "data": {} }
```

Lỗi:

| Mã | Khi nào | `message` |
| --- | --- | --- |
| `400` | | |
| `409` | | |
