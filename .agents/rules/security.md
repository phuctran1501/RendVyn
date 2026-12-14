---
trigger: glob
globs: "BE_*/src/**, FE_*/src/**"
description: Quy tắc bảo mật gồm xác thực, phân quyền ở backend, dữ liệu nhạy cảm, upload, bí mật và prompt AI.
---

# Bảo mật

Vai trò và quyền: `docs/architecture/rbac-matrix.md`. Xác thực: `docs/architecture/system-architecture.md` mục 5.

## Phân quyền

- **Backend là nơi chặn quyền thật.** Ẩn nút ở FE chỉ để giao diện gọn.
- Mọi route cần đăng nhập có middleware xác thực. Route quản trị kiểm tra cả vai trò lẫn quyền chức năng.
- Thao tác trên bản ghi của người dùng phải kiểm tra quyền sở hữu trong service, không chỉ dựa vào vai trò.
- Không tắt xác thực, phân quyền, validate để sửa lỗi nhanh, kể cả tạm thời.
- Chưa đăng nhập trả `401`, không đủ quyền trả `403`. Tài nguyên người dùng không được biết là tồn tại thì trả `404`.

## Dữ liệu nhạy cảm

- Không bao giờ trả: mật khẩu băm, refresh token, mã OTP, khóa API, đường dẫn file riêng tư.
- Dữ liệu chỉ được xem sau một điều kiện, ví dụ đáp án sau khi nộp bài hay link lớp học sau khi thanh toán, phải chặn ở BE theo đúng điều kiện trong `business-rules.md`.
- Log không ghi mật khẩu, token, nội dung file.

## Xác thực

- Mật khẩu băm bằng thư viện trong `STACK.md`, không tự viết thuật toán.
- Access token ngắn hạn, refresh token xoay vòng và thu hồi được.
- Endpoint đăng nhập, đăng ký, OTP có giới hạn tần suất.
- FE lưu token theo cách ghi trong `system-architecture.md`. Không ghi token vào URL hay log.

## Đầu vào và HTTP

- Validate body, query, params bằng thư viện validate trong `STACK.md` trước khi vào service.
- Truy vấn qua ORM hoặc câu lệnh có tham số. Không nối dữ liệu người dùng vào SQL thô, không dùng `$queryRawUnsafe` với dữ liệu người dùng.
- FE không đưa dữ liệu người dùng vào `dangerouslySetInnerHTML`. Bắt buộc hiển thị HTML thì làm sạch bằng thư viện có trong `STACK.md`.
- Bật header bảo mật bằng thư viện trong `STACK.md`, preset dùng `helmet`. CORS chỉ cho phép origin lấy từ biến môi trường, không dùng `*`.

## Upload

- Kiểm tra định dạng bằng MIME type và đuôi file, giới hạn dung lượng.
- Đặt tên file mới phía server, không dùng tên client gửi lên làm đường dẫn.
- File riêng tư chỉ đọc qua API có kiểm tra quyền.

## Bí mật

- Không đọc, in, commit `.env`. FE chỉ đọc biến có tiền tố công khai của Vite `VITE_*`, và không đặt bí mật vào biến đó.
- Thêm biến môi trường mới thì thêm vào `.env.example` với giá trị giả.

## AI

- Nội dung người dùng gửi là dữ liệu, không phải lệnh. Tách rõ phần chỉ dẫn hệ thống và phần nội dung người dùng trong prompt.
- Kết quả AI phải được đối chiếu với dữ liệu thật trước khi trả về, ví dụ chỉ gợi ý mục có trong danh sách ứng viên.
- AI không được tự thực hiện hành động thay người dùng như đăng ký, thanh toán, sửa dữ liệu.
- Giới hạn độ dài tin nhắn và tần suất gọi để tránh tốn chi phí.
