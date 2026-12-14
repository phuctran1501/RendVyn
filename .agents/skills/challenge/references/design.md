# Checklist giai đoạn 5: Giao diện

Tài liệu: `DESIGN_SYSTEM.md`, `docs/ui-ux/page-map.md`, `docs/ui-ux/pages/*.md` (bỏ qua `_page-spec-template.md`). Đọc kèm `user-stories.md`, `rbac-matrix.md`, `enum.md`, `api-spec.md`, `PRODUCT.md` (Operating Context, Accessibility).

## Kiểm tra máy móc

### Design system (`DESIGN_SYSTEM.md`)

- Mỗi màu dùng cho chữ trên nền có kết quả kiểm tra tương phản đạt mức đã chọn. Cặp màu chưa kiểm tra thì đánh dấu.
- Có màu cho đủ trạng thái ngữ nghĩa: thành công, cảnh báo, lỗi, thông tin, vô hiệu hóa.
- Mỗi giá trị enum hiển thị cho người dùng dưới dạng nhãn hoặc huy hiệu (trạng thái đơn, trạng thái thanh toán) có quy ước màu hoặc kiểu hiển thị.
- Token được đặt tên và dùng thống nhất. Giá trị cứng (mã màu, px) xuất hiện trong quy tắc component mà không qua token thì đánh dấu.
- Có quy định cho trạng thái tương tác: hover, focus nhìn thấy được, active, disabled, loading.
- Mục chuyển động có tôn trọng thiết lập giảm chuyển động của người dùng.
- Mục responsive có điểm ngắt và quy tắc cho màn hình nhỏ nhất mà `PRODUCT.md` yêu cầu.
- Mục khả năng truy cập khớp `PRODUCT.md` mục Accessibility.

### Bản đồ trang (`page-map.md`)

- Mỗi trang có story trong cột Story, và mỗi story có tương tác người dùng có ít nhất một trang. Story không có trang nào thì đánh dấu, trừ story chỉ chạy nền.
- Cột Guard của mỗi trang khớp vai trò được phép trong `rbac-matrix.md`.
- Mỗi vai trò chính có sơ đồ hành trình, và hành trình chỉ đi qua trang có trong danh sách.
- Mỗi trang có spec trong `docs/ui-ux/pages/` hoặc ghi rõ chưa viết.
- Đường dẫn không trùng nhau. Trang chi tiết tài nguyên riêng tư không lộ id dễ đoán mà không có kiểm tra quyền ở backend.

### Spec trang (`docs/ui-ux/pages/*.md`)

- Mỗi spec có đủ mục theo mẫu: mục đích, thành phần, nút và hành động, trạng thái giao diện, validate và thông báo, responsive, tiêu chí nghiệm thu.
- Mỗi hành động gọi API có endpoint tồn tại trong `api-spec.md`, đúng method.
- Mỗi trang lấy dữ liệu có đủ trạng thái: đang tải, rỗng, lỗi, không có quyền.
- Mỗi mã lỗi mà endpoint có thể trả (`400`, `403`, `404`, `409`) có cách hiển thị trên trang.
- Validate ở form khớp ràng buộc trong body của endpoint: bắt buộc, độ dài, định dạng.
- Nút hoặc hành động chỉ hiện khi trạng thái cho phép (ví dụ nút hủy chỉ hiện ở trạng thái còn được hủy) và điều kiện đó khớp `enum.md` và BR.
- Hành động gây hậu quả khó đảo ngược (xóa, hủy, thanh toán) có bước xác nhận và chống bấm hai lần.
- Tiêu chí nghiệm thu của trang truy về kịch bản Gherkin của story tương ứng.

## Mẫu hỏi ngược

| Mẫu | Câu hỏi gợi ý |
| --- | --- |
| Dữ liệu cực đại | Tên sản phẩm rất dài, danh sách 1.000 dòng, ảnh lỗi không tải được: trang hiển thị thế nào? |
| Trạng thái đổi giữa chừng | Người dùng đang mở trang thì dữ liệu đổi (đơn vừa bị hủy, giá vừa đổi): khi bấm hành động thì thấy gì? |
| Mạng chậm | Thao tác mất 10 giây: người dùng có biết đang xử lý không, có bấm lại được không? |
| Điện thoại | Bảng nhiều cột, thao tác kéo thả, xem 3D trên màn hình 375px thì sao? |
| Bàn phím và trình đọc màn hình | Đi hết luồng chính chỉ bằng bàn phím được không? Thông báo lỗi có được đọc lên không? |
| Nhiều vai trò | Một tài khoản giữ nhiều vai trò thì chuyển giữa các vùng giao diện thế nào? |
| Quay lại và làm mới | Bấm quay lại hoặc tải lại trang giữa luồng thanh toán, giữa form nhiều bước thì dữ liệu có mất không, có gửi lặp không? |
