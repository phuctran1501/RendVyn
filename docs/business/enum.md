---
status: draft
updated: 2026-12-08
---

# Enum và trạng thái

Nguồn chuẩn cho giá trị trạng thái, loại dữ liệu cố định và loại thông báo. Backend, Frontend, tài liệu API và test dùng đúng tên ở đây. Luồng chuyển trạng thái và điều kiện nằm ở [business-rules.md](business-rules.md).

<!--
Hướng dẫn điền:
- Mỗi enum một mục cấp 2, tên mục là tên enum dùng trong code, ví dụ OrderStatus.
- Giá trị viết HOA_CÓ_GẠCH_DƯỚI, chọn một kiểu thống nhất: tiếng Anh như PENDING hoặc tiếng Việt không dấu như CHO_DUYET.
- Cột "Chuyển sang" liệt kê các trạng thái được phép chuyển tới, để trống nếu là trạng thái cuối.
- Thêm giá trị mới thì cập nhật file này cùng lúc với schema và api-spec.
-->

## Quy ước đặt tên

_Chưa chốt: dùng tiếng Anh hay tiếng Việt không dấu cho giá trị enum._

## Mẫu một enum

<!-- Xóa mục mẫu này khi đã có enum thật. -->

### <TenEnum>

| Giá trị       | Ý nghĩa   | Chuyển sang   |
| ------------- | --------- | ------------- |
| `GIA_TRI_1`   | <Ý nghĩa> | `GIA_TRI_2`   |
| `GIA_TRI_2`   | <Ý nghĩa> |               |

## Loại thông báo

<!-- Mỗi sự kiện tạo thông báo một dòng: mã loại, khi nào tạo, gửi cho ai. -->

| Mã loại | Khi nào tạo | Người nhận |
| ------- | ----------- | ---------- |
|         |             |            |
