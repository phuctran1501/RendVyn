---
trigger: model_decision
description: Áp dụng khi viết hoặc sửa test, và trước khi báo một việc sửa code là đã xong. Gồm lệnh kiểm tra bắt buộc cho FE và BE, cách kiểm tra bằng trình duyệt thật.
---

# Kiểm thử và kiểm tra trước khi báo xong

Lệnh cụ thể lấy theo `STACK.md`. Giá trị dưới đây là của preset React + Express + Prisma.

## Kiểm tra bắt buộc

| Vùng sửa | Phải chạy | Đạt khi |
| --- | --- | --- |
| `FE_*/` | `npm run lint`, `npm run build` trong thư mục FE | Không lỗi |
| `BE_*/` | Bật server, chạy test của module liên quan | Test qua, server không lỗi khi khởi động |
| Giao diện | Mở trang bằng `playwright-cli`, đi qua luồng chính, chụp snapshot | Luồng chạy được, không lỗi console |
| Chỉ tài liệu | `npx prettier --check <file>` nếu dự án có Prettier | Không lỗi định dạng |

- Không nói đã chạy khi chưa chạy. Không chạy được, ví dụ thiếu DB hoặc thiếu biến môi trường, thì báo rõ thiếu gì.
- Test hỏng sau khi sửa thì sửa trước khi báo xong. Test hỏng từ trước thì báo, không tự sửa lan.

## Viết test

- Bám tiêu chí chấp nhận Gherkin trong `docs/requirements/user-stories.md`. Mỗi kịch bản là một test.
- Mỗi endpoint có ít nhất: một trường hợp thành công, chưa đăng nhập trả `401`, sai quyền trả `403`, dữ liệu sai trả `400`, sai trạng thái trả `409` nếu có.
- Test quy tắc nghiệp vụ ghi mã `BR-...` trong tên hoặc mô tả test.
- **CSDL dùng chung:** test không được xóa dữ liệu người khác, không reset, không seed lại. Dữ liệu test tạo ra phải có tiền tố nhận biết và tự dọn sau khi chạy.

## Kiểm tra bằng trình duyệt

- Dùng skill `playwright-cli`. Mở trang, thao tác theo luồng, chụp snapshot để đọc cấu trúc trang thay vì đoán.
- Kiểm tra giao diện: không tràn ngang ở 320px, chụp snapshot ở 375px, 768px, 1280px.
- Đóng trình duyệt khi xong. Thư mục `.playwright-cli/` không commit.
