---
status: draft
updated: 2026-12-08
---

# User stories và tiêu chí chấp nhận

Yêu cầu nhìn từ phía người dùng. Mỗi story viết theo chuẩn INVEST: độc lập, thương lượng được, có giá trị, ước lượng được, đủ nhỏ, kiểm thử được. Tiêu chí chấp nhận viết bằng Gherkin để chuyển thẳng thành test.

<!--
Hướng dẫn điền:
- Mã story US-<số>, nhóm theo module hoặc theo vai trò.
- Vai trò khớp tên mã trong docs/architecture/rbac-matrix.md.
- Tiêu chí chấp nhận giữ từ khóa Gherkin tiếng Anh Given, When, Then, And, But để công cụ test đọc được; nội dung viết tiếng Việt.
- Mỗi story có ít nhất một kịch bản thành công và một kịch bản bị chặn hoặc lỗi.
- Ghi mã quy tắc BR-... mà story dựa vào, để khi quy tắc đổi biết story nào phải sửa.
- Mức ưu tiên: P0 bắt buộc cho MVP, P1 nên có, P2 làm sau.
-->

## Mẫu một story

<!-- Xóa mục mẫu này khi đã có story thật. -->

### US-<số>: <Tiêu đề ngắn>

- **Là:** <vai trò>
- **Tôi muốn:** <hành động>
- **Để:** <lợi ích>
- **Ưu tiên:** P0 | P1 | P2
- **Quy tắc liên quan:** BR-<NHÓM>-<số>

```gherkin
Scenario: <Kịch bản thành công>
  Given <trạng thái ban đầu>
  When <người dùng làm gì>
  Then <kết quả mong đợi>

Scenario: <Kịch bản bị chặn hoặc lỗi>
  Given <trạng thái ban đầu>
  When <người dùng làm gì>
  Then <hệ thống từ chối thế nào, thông báo gì>
```

## Danh sách story

_Chưa có._
