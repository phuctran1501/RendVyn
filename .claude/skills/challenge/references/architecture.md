# Checklist giai đoạn 3: Kiến trúc

Tài liệu: `docs/architecture/system-architecture.md`, `docs/api-spec/api-conventions.md`, `docs/api-spec/api-spec.md`, `docs/database/database-design.md`, `docs/architecture/non-functional-requirements.md`, `docs/architecture/deployment.md`, và `docs/ai-integration/ai-integration.md` nếu sản phẩm có AI. Đọc kèm `STACK.md`, `business-rules.md`, `enum.md`, `rbac-matrix.md`.

## Kiểm tra máy móc

### Module và phân tầng (`system-architecture.md`)

- Mỗi module ở mục 3 có trong mục lục `api-spec.md`, và ngược lại.
- Mỗi model trong từ điển dữ liệu thuộc đúng một module. Model không có module sở hữu thì đánh dấu.
- Không có hai module cùng ghi vào một bảng mà không nói rõ module nào sở hữu.
- Phụ thuộc giữa các module không vòng tròn. Module A gọi B và B gọi A thì đánh dấu.
- Mỗi luồng chính ở mục 4 dùng đúng tên module, endpoint và trạng thái có trong tài liệu khác.
- Mỗi tích hợp ngoài ở mục 7 có cách xử lý khi lỗi, timeout và gọi lại.
- Mục 8 nói rõ thao tác nào cần transaction. Thao tác ghi nhiều bảng mà không có trong danh sách transaction thì đánh dấu.
- Công nghệ nhắc tới trong kiến trúc có trong `STACK.md`.

### API (`api-conventions.md`, `api-spec.md`)

- Mỗi endpoint theo đúng quy ước URL, request, response, mã trạng thái trong `api-conventions.md`.
- Mỗi endpoint có: quyền, quy tắc BR, body hoặc query, response thành công, bảng lỗi.
- Quyền của endpoint khớp `rbac-matrix.md`: vai trò được phép, và **kiểm tra sở hữu** cho tài nguyên chỉ chủ sở hữu được đụng.
- Bảng lỗi có đủ trường hợp áp dụng: `400` dữ liệu sai, `401` chưa đăng nhập, `403` sai quyền hoặc không sở hữu, `404` không tồn tại, `409` sai trạng thái hoặc trùng.
- Endpoint đổi trạng thái chỉ cho phép đúng các bước chuyển có trong `enum.md`. Bước chuyển trong enum không có endpoint hoặc job nào thực hiện thì đánh dấu. Endpoint cho phép bước chuyển không có trong enum thì đánh dấu.
- Endpoint mà gọi lặp sẽ gây hậu quả (tạo đơn, thanh toán, nhận callback, hoàn tiền) có cơ chế idempotency, tức là gọi nhiều lần vẫn chỉ ghi một lần: khóa idempotency, ràng buộc unique, hoặc kiểm tra trạng thái.
- Endpoint nhận callback từ bên ngoài có cách xác thực nguồn gọi, ví dụ kiểm tra chữ ký.
- Endpoint danh sách có phân trang, sắp xếp, lọc theo quy ước. Endpoint trả danh sách không giới hạn thì đánh dấu.
- Response không trả trường nhạy cảm: mật khẩu, token, dữ liệu của người khác, dữ liệu nội bộ.
- Kiểu dữ liệu trong body và response khớp kiểu trong từ điển dữ liệu. Tên enum trong API khớp `enum.md`.
- Upload có giới hạn loại file và dung lượng.

### CSDL (`database-design.md`)

- Mỗi enum trong `enum.md` cần lưu trữ có kiểu tương ứng trong schema, cùng giá trị.
- Tiền dùng kiểu số chính xác (số nguyên đơn vị nhỏ nhất hoặc decimal), không dùng float.
- Thời gian theo quy ước múi giờ trong `PRODUCT.md`.
- Mỗi quy tắc "lưu snapshot" trong BR có trường snapshot tương ứng trên bảng.
- Mỗi bất biến nghiệp vụ có ràng buộc hoặc cơ chế giữ: số không âm, unique (một đánh giá mỗi món, một mã giao dịch mỗi callback), khóa ngoại.
- Quy tắc xóa cứng hoặc ẩn mềm trong BR khớp với schema: có cột đánh dấu xóa thì phải có trong từ điển; xóa cứng thì khóa ngoại phải xử lý được dữ liệu liên quan.
- Trạng thái tính động trong BR không bị lưu thành cột trạng thái.
- Truy vấn chính trong luồng chính và endpoint danh sách có chỉ mục phù hợp.
- Quan hệ nhiều-nhiều có bảng trung gian. Trường lặp lại giữa các bảng có lý do (snapshot) hoặc bị đánh dấu.
- Quy trình migration ghi rõ ai được chạy, chạy ở đâu, cách khôi phục.

### Việc nền và tranh chấp dữ liệu

- Mỗi quy tắc "tự động sau N ngày", "hết hạn", "tự xóa" có job thực hiện: chạy ở đâu, bao lâu một lần, chạy lại có an toàn không.
- Thao tác giữ tài nguyên giới hạn (tồn kho, chỗ) có cách chống hai người cùng lấy phần cuối: khóa dòng, cập nhật có điều kiện, hoặc ràng buộc.
- Quy tắc cô lập lỗi trong BR (ví dụ AI lỗi không chặn mua hàng) được thể hiện trong kiến trúc: gọi bất đồng bộ, có timeout, có câu dự phòng.

### Yêu cầu phi chức năng, triển khai, AI

- Mỗi dòng trong `non-functional-requirements.md` có con số hoặc tiêu chí kiểm tra được, và cách đo. Dòng chỉ có chữ như "nhanh", "an toàn" thì đánh dấu.
- Có giới hạn tần suất cho endpoint dễ bị lạm dụng: đăng nhập, đăng ký, gọi AI, upload.
- `deployment.md` liệt kê đủ biến môi trường mà kiến trúc cần, không chứa giá trị bí mật thật.
- Mỗi môi trường có CSDL, nơi lưu file, khóa dịch vụ ngoài riêng hoặc ghi rõ dùng chung.
- Có AI thì `ai-integration.md` có: cách gọi, timeout, câu dự phòng khi lỗi, cách kiểm tra kết quả trước khi dùng (ví dụ AI chỉ được đề xuất sản phẩm có thật thì phải đối chiếu lại với CSDL), giới hạn chi phí.

## Mẫu hỏi ngược

| Mẫu | Câu hỏi gợi ý |
| --- | --- |
| Gọi lặp | Người dùng bấm hai lần, mạng gửi lại, cổng thanh toán gọi callback ba lần: mỗi endpoint ghi dữ liệu xử lý ra sao? |
| Hỏng giữa chừng | Thao tác nhiều bước hỏng ở bước giữa (đã giữ hàng nhưng tạo thanh toán lỗi) thì quay lui thế nào, dữ liệu nào còn sót? |
| Job chết | Job chạy theo lịch bị dừng giữa chừng hoặc chạy trùng hai lần thì sao? Ai biết job đã không chạy? |
| Dịch vụ ngoài chậm | Dịch vụ ngoài trả lời sau 30 giây hoặc không trả lời: timeout bao lâu, người dùng thấy gì, có gọi lại không? |
| Tăng trưởng | Dữ liệu tăng gấp 100 lần thì truy vấn nào chậm đầu tiên? Bảng nào phình nhanh nhất, có cần dọn không? |
| Quyền ở tầng dữ liệu | Có endpoint nào lấy dữ liệu theo id mà quên kiểm tra sở hữu không? Danh sách có lọc theo người dùng hiện tại không? |
| Truy vết sự cố | Khi khách khiếu nại "tôi bị trừ tiền mà không có đơn", dữ liệu nào giúp tra lại chuyện đã xảy ra? |
| Bí mật và dữ liệu nhạy cảm | Dữ liệu nào cần mã hóa, che bớt khi ghi log? File riêng tư được cấp link xem thế nào, link hết hạn sau bao lâu? |
| Môi trường | Dữ liệu thử ở môi trường dev có lẫn sang production được không? Ai được chạy migration ở production? |
