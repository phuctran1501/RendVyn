---
paths:
  - "BE_*/src/services/**"
  - "BE_*/src/validators/**"
  - "BE_*/tests/**"
  - "FE_*/src/pages/**"
---

<!-- Sinh tự động từ .agents/rules/business.md bằng scripts/sync-agents.mjs. Không sửa tay. -->

# Quy tắc nghiệp vụ

Nguồn chuẩn: `docs/business/business-rules.md`. Trạng thái: `docs/business/enum.md`. Bối cảnh: `PRODUCT.md`.

## Cách áp dụng

- Trước khi viết service, validator, test hoặc trang có nghiệp vụ, đọc nhóm quy tắc liên quan trong `business-rules.md`.
- Chỉ code theo quy tắc trong tài liệu `status: approved`. Tài liệu còn `draft` thì hỏi trước khi dựa vào.
- Quy tắc nằm trong mục "Chưa chốt" thì **không tự quyết**. Giữ hành vi hiện tại nếu đã có code, hoặc hỏi người dùng.
- Ghi mã `BR-...` trong comment ở chỗ thực thi quy tắc khó hiểu, và trong tên test.
- Thấy code hiện tại trái quy tắc đã duyệt thì báo, không tự sửa nếu ngoài phạm vi được giao.
- Quy tắc kiểm tra ở BE. FE có thể kiểm tra sớm để báo lỗi nhanh, nhưng không thay được BE.

## Quy tắc quan trọng nhất

<!--
Điền khi business-rules.md đã approved: chép ngắn 5 đến 15 quy tắc dễ làm sai nhất, mỗi quy tắc một dòng kèm mã BR.
Ví dụ dạng câu: "BR-ORDER-03: mỗi học viên chỉ có một đơn còn hiệu lực cho mỗi khóa, chặn trùng ở service."
Không chép toàn bộ file, phần còn lại agent đọc trong business-rules.md.
-->

_Chưa có._
