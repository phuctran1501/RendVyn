---
status: draft
updated: 2026-12-08
---

# Tích hợp AI

Chỉ cần điền khi `PRODUCT.md` có tính năng dùng AI. Không có thì giữ nguyên `_Chưa có._` ở các mục.

Nhà cung cấp và thư viện lấy theo `STACK.md`. Quy tắc bảo mật khi gọi AI nằm ở `.agents/rules/security.md` mục "AI".

<!--
Hướng dẫn điền:
- Không ghi cứng tên phiên bản model trong tài liệu này. Tên model đặt trong biến môi trường, ví dụ AI_MODEL, để đổi được mà không sửa code.
- Mỗi tính năng AI phải có câu trả lời dự phòng khi AI lỗi hoặc quá thời gian. Người dùng không được thấy lỗi kỹ thuật.
- Mục nào chưa quyết thì đưa xuống "Chưa chốt", không tự chọn thay người dùng.
-->

## 1. Tính năng dùng AI

| Tính năng | Story | Đầu vào | Đầu ra | Khi AI lỗi thì |
| --- | --- | --- | --- | --- |
| | | | | |

## 2. Cách gọi

Preset React + Express + Prisma gom mọi lần gọi AI vào một chỗ là `BE_<Tên>/src/config/ai.js`. Service nghiệp vụ chỉ gọi hàm trong file này, không gọi thẳng SDK hay HTTP của nhà cung cấp.

| Mục | Giá trị |
| --- | --- |
| Nhà cung cấp | |
| Biến môi trường | |
| Thời gian chờ tối đa | |
| Số lần thử lại | |
| Câu trả lời dự phòng | |
| Giới hạn độ dài tin nhắn | |
| Giới hạn tần suất gọi | |

## 3. Prompt

- Phần chỉ dẫn hệ thống viết cố định trong code, phần nội dung người dùng truyền riêng. Không nối chuỗi người dùng vào giữa chỉ dẫn.
- Cần dữ liệu có cấu trúc thì yêu cầu AI trả JSON theo schema, rồi validate bằng thư viện validate trong `STACK.md`. Sai schema thì dùng câu trả lời dự phòng.
- Prompt dài hoặc đổi thường xuyên thì đặt trong file riêng cạnh service, có ghi tính năng dùng nó.

## 4. Kiểm tra kết quả

- Kết quả AI phải đối chiếu với dữ liệu thật trước khi trả về. Ví dụ AI gợi ý khóa học thì chỉ giữ những mã có trong danh sách ứng viên đã gửi đi.
- AI không tự thực hiện hành động thay người dùng như đăng ký, thanh toán, sửa dữ liệu.
- Ghi log thời gian phản hồi và lỗi, không ghi nội dung riêng tư của người dùng.

## 5. Kiểm thử

- Test dùng bản giả của hàm trong `config/ai.js`, không gọi AI thật để test không tốn tiền và không chập chờn.
- Có test cho trường hợp AI lỗi, quá thời gian và trả sai định dạng.

## Chưa chốt

_Chưa có._
