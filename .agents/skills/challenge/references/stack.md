# Checklist giai đoạn 2: Công nghệ

Tài liệu: `STACK.md`, `docs/dev-logs/adr/*.md`, `docs/techs/decision-checklist.md`. Đọc kèm `PRODUCT.md` (Operating Context, ràng buộc, mốc thời gian) và `business-rules.md` để lấy nhu cầu.

## Kiểm tra máy móc

### Đủ và khớp

- Mỗi hạng mục có đánh dấu `· ADR` trong `decision-checklist.md` đã có ADR tương ứng trong `docs/dev-logs/adr/`.
- Mỗi lựa chọn trong bảng "Lựa chọn" của `STACK.md` khớp với ADR của nó: cùng công nghệ, ADR không ở trạng thái `superseded` mà `STACK.md` vẫn dùng.
- Mỗi thư viện trong "Thư viện được phép" phục vụ một lựa chọn trong bảng "Lựa chọn". Không có hai thư viện cùng làm một việc mà không ghi lý do.
- Không có thứ nằm cùng lúc trong "Thư viện được phép" và "Không dùng".
- Ô trống trong bảng "Lựa chọn" phải nằm trong "Chưa chốt".
- Phiên bản ghi trong `STACK.md` có nguồn, hoặc để trống và nằm trong "Chưa chốt". Phiên bản không rõ nguồn thì đánh dấu.
- Mỗi ADR có đủ bối cảnh, các phương án, quyết định, hệ quả. ADR chỉ có quyết định mà không có phương án bị loại thì đánh dấu.

### Phủ nhu cầu nghiệp vụ

Với mỗi nhu cầu dưới đây, nếu tài liệu nghiệp vụ có nhắc tới thì `STACK.md` phải có lựa chọn đáp ứng, hoặc ghi rõ tự làm, hoặc ghi vào "Chưa chốt":

- Việc chạy theo lịch hoặc tự động sau N ngày: thư viện hoặc dịch vụ lập lịch job.
- Việc chạy lâu hoặc gọi dịch vụ chậm (AI, xử lý ảnh, gửi mail): hàng đợi hoặc xử lý bất đồng bộ.
- Upload file, ảnh, mô hình 3D: nơi lưu file, giới hạn dung lượng, cách cấp quyền xem.
- Thanh toán: cổng thanh toán hoặc sandbox cụ thể, cách nhận callback.
- Thông báo: trong ứng dụng, email, realtime. Có realtime thì phải có công nghệ realtime.
- Tìm kiếm, lọc nhiều tiêu chí: CSDL tự làm được hay cần công cụ tìm kiếm riêng.
- Xác thực: cách lưu phiên, làm mới token, quên mật khẩu nếu có trong phạm vi.
- AI: nhà cung cấp, mô hình, chi phí, cách xử lý khi lỗi.
- Đa ngôn ngữ, tiền tệ, múi giờ theo Operating Context.

### Phù hợp ràng buộc

- Lựa chọn phù hợp quy mô nhóm, kỹ năng và mốc thời gian đã ghi trong `PRODUCT.md`. Công nghệ mới với nhóm mà không có lý do hoặc kế hoạch học thì đánh dấu.
- Có lựa chọn kéo theo chi phí vận hành (dịch vụ trả phí, GPU, lưu trữ lớn) thì phải có ghi chú chi phí hoặc giới hạn gói miễn phí.
- "Hệ quả cho các giai đoạn sau" có đủ: phân tầng backend, kiểu response, cách gọi API ở frontend, cách chạy test, ai được chạy migration.

## Mẫu hỏi ngược

| Mẫu | Câu hỏi gợi ý |
| --- | --- |
| Lối thoát | Dịch vụ ngoài này ngừng, đổi giá hoặc hết gói miễn phí thì thay bằng gì, tốn bao nhiêu công? |
| Giới hạn gói miễn phí | Gói miễn phí giới hạn bao nhiêu request, dung lượng, thời gian chạy? Demo hoặc bảo vệ có vượt không? |
| Kỹ năng | Ai trong nhóm đã dùng công nghệ này? Nếu chưa ai dùng, dành bao lâu để học? |
| Chạy cục bộ | Mỗi thành viên chạy được toàn bộ hệ thống trên máy mình không, hay phụ thuộc dịch vụ đám mây? |
| Dữ liệu dùng chung | CSDL dùng chung hay mỗi người một bản? Ai được chạy migration? |
| Bí mật | Khóa API, chuỗi kết nối lưu ở đâu, chia sẻ cho thành viên thế nào? |
| Môi trường thử | Cổng thanh toán, AI có môi trường thử nghiệm không, gọi thử có tốn tiền không? |
