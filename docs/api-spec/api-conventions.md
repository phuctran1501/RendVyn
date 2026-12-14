---
status: draft
updated: 2026-12-08
---

# Quy ước API

Quy ước chung cho mọi endpoint. Chi tiết từng endpoint nằm ở [api-spec.md](api-spec.md).

Giá trị mặc định dưới đây lấy theo preset React + Express + Prisma. Không dùng preset thì sửa cho khớp `STACK.md` trước khi duyệt.

## URL

- Tiền tố `/api/<module>`, tên module **số ít**, chữ thường, nhiều từ thì kebab-case. Ví dụ `/api/course`, `/api/course/:id`.
- Tài nguyên con tối đa 2 cấp. Ví dụ `/api/course/:id/session`.
- Hành động không phải CRUD dùng động từ ở cuối: `POST /api/enrollment/:id/cancel`.
- Không đánh phiên bản trong URL khi chưa có client cũ cần giữ.

| Việc | Method |
| --- | --- |
| Lấy danh sách, xem chi tiết | `GET` |
| Tạo mới, hành động | `POST` |
| Sửa một phần | `PATCH` |
| Ẩn hoặc xóa | `DELETE`, hoặc `PATCH` đổi trạng thái nếu dữ liệu phải giữ lại |

## Request

- JSON dùng camelCase. Ngày giờ gửi chuỗi ISO 8601.
- Upload file dùng `multipart/form-data`, ghi rõ tên field, định dạng và dung lượng tối đa trong spec.
- Xác thực bằng header `Authorization: Bearer <accessToken>`.
- Body, query, params đều validate ở BE. Trường không khai báo trong schema bị bỏ qua.

## Response

Thành công:

```json
{ "success": true, "message": "Tạo khóa học thành công", "data": {} }
```

Danh sách có phân trang:

```json
{
  "success": true,
  "message": "",
  "data": {
    "items": [],
    "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
  }
}
```

- Phân trang bằng query `page`, `limit`. Mặc định `page=1`, `limit=10`, tối đa `100`.

Thất bại:

```json
{ "success": false, "message": "Email đã được sử dụng", "errors": [{ "field": "email", "message": "Email đã được sử dụng" }] }
```

- `message` viết tiếng Việt có dấu, FE hiển thị nguyên văn, không tự bịa thông báo.
- `errors` chỉ có khi lỗi validate.
- Ngày giờ trả về là chuỗi ISO 8601 theo UTC. FE đổi sang múi giờ hiển thị.
- Không trả trường nhạy cảm: mật khẩu băm, token, đáp án đúng khi chưa được xem, đường dẫn file riêng tư.

## Mã trạng thái

| Mã | Khi nào |
| --- | --- |
| `200` | Thành công |
| `201` | Tạo mới thành công |
| `400` | Dữ liệu sai định dạng hoặc vi phạm quy tắc nghiệp vụ |
| `401` | Chưa đăng nhập, token sai hoặc hết hạn |
| `403` | Đã đăng nhập nhưng không đủ quyền |
| `404` | Không tìm thấy, hoặc không có quyền biết tài nguyên tồn tại |
| `409` | Xung đột trạng thái: trùng dữ liệu, sai trạng thái để thực hiện hành động |
| `413` | File quá lớn |
| `429` | Vượt giới hạn tần suất |
| `500` | Lỗi chưa lường trước, kèm request id để tra log |

## Tài liệu

- `api-spec.md` là nguồn chuẩn. **Endpoint chưa có trong `api-spec.md` thì chưa tính là xong.**
- Đổi contract đang được FE dùng thì cập nhật `api-spec.md` cùng lúc và báo người làm FE.
- `openapi-template.yaml` chỉ dùng khi `STACK.md` chọn OpenAPI làm nguồn chuẩn thay cho Markdown.

## Chưa chốt

_Chưa có._
