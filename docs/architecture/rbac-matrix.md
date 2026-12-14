---
status: draft
updated: 2026-12-08
---

# Vai trò và phân quyền

Nguồn chuẩn cho vai trò, quyền chức năng và quyền trên từng nhóm tài nguyên. Quy tắc nghiệp vụ chi tiết nằm ở [business-rules.md](../business/business-rules.md).

<!--
Hướng dẫn điền:
- Điền mục 1 trước, rồi mục 2 nếu một vai trò cần chia nhỏ quyền, cuối cùng là ma trận ở mục 3.
- Tên mã vai trò và quyền dùng đúng như trong code, ví dụ STUDENT, MANAGE_PAYMENTS.
- Ô nào có điều kiện thì đánh dấu * và giải thích ở cột Ràng buộc.
-->

## 1. Vai trò

| Mã vai trò | Tên hiển thị | Mô tả | Cách có tài khoản |
| ---------- | ------------ | ----- | ----------------- |
| `GUEST`    | Khách        | Chưa đăng nhập, chỉ xem nội dung công khai | Không cần tài khoản |
|            |              |       |                   |

<!-- Cột "Cách có tài khoản": tự đăng ký, tự đăng ký rồi chờ duyệt, được admin tạo, tạo bằng seed. -->

## 2. Quyền chức năng

<!-- Chỉ cần khi một vai trò được chia nhỏ quyền, ví dụ admin trưởng cấp từng chức năng cho admin thường. Không cần thì ghi "Không dùng". -->

| Mã quyền | Cho phép làm gì | Ai được cấp | Ai cấp |
| -------- | --------------- | ----------- | ------ |
|          |                 |             |        |

## 3. Ma trận quyền trên tài nguyên

Ký hiệu: `C` tạo, `R` xem, `U` sửa, `D` xóa hoặc ẩn, `-` không có quyền, `*` có điều kiện.

| Nhóm tài nguyên | `GUEST` | <vai trò> | <vai trò> | Ràng buộc |
| --------------- | :-----: | :-------: | :-------: | --------- |
|                 |         |           |           |           |

## 4. Quy tắc sở hữu

<!-- Bản ghi nào chỉ chủ sở hữu được xem hoặc sửa, kiểm tra bằng trường nào, sai thì trả mã lỗi gì. -->

_Chưa điền._

## 5. Nguyên tắc thực thi

- Mọi kiểm tra quyền thực hiện ở Backend, cả vai trò lẫn quyền chức năng lẫn quyền sở hữu. Ẩn nút ở Frontend chỉ để giao diện gọn, không phải bảo mật.
- Chưa đăng nhập trả `401`, đã đăng nhập nhưng không đủ quyền trả `403`.
- Dữ liệu nhạy cảm không trả về cho người không có quyền, kể cả khi Frontend không hiển thị.

## Chưa chốt

_Chưa có._
