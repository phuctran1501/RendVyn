# Checklist giai đoạn 1: Nghiệp vụ

Tài liệu: `PRODUCT.md`, `docs/business/business-rules.md`, `docs/business/enum.md`, `docs/architecture/rbac-matrix.md`, `docs/requirements/user-stories.md`.

## Kiểm tra máy móc

### Trạng thái và enum

- Mỗi mũi tên trong `stateDiagram-v2` của `business-rules.md` có trong cột "Chuyển sang" của `enum.md`, và ngược lại.
- Mỗi giá trị trong sơ đồ có trong enum. Tên viết giống hệt nhau.
- Mỗi máy trạng thái có trạng thái cuối. Trạng thái có cột "Chuyển sang" trống phải thật sự là trạng thái cuối trong sơ đồ.
- Trạng thái nào chờ một bên hành động (chờ xác nhận, chờ thanh toán, chờ duyệt) mà không có hạn chờ hoặc bước tự chuyển thì đánh dấu **có thể kẹt**.
- Hai enum mô tả cùng một sự việc (cùng tên giá trị ở hai enum, hoặc trạng thái của thực thể A lặp lại vòng đời của thực thể B) thì đánh dấu **trùng nguồn sự thật**.
- Trạng thái tính ra được từ dữ liệu khác (ví dụ hết hàng suy từ tồn kho) mà lại lưu thành status thì đánh dấu.
- Thực thể có vòng đời mà khi bị hủy ở giữa chừng không có trạng thái thể hiện (ví dụ thanh toán của đơn bị hủy khi chưa thu tiền) thì đánh dấu.
- Mục "Chưa chốt" ghi "Chưa có" trong khi bạn tìm thấy điểm còn mở thì đánh dấu.

### Quy tắc, quyền và story

- Mỗi tính năng trong "MVP phải có" của `PRODUCT.md` có ít nhất một BR và một story.
- Mỗi tính năng hoặc khả năng được nhắc tên ở bất kỳ file nào (vai trò, RBAC, positioning) phải có BR, nếu không thì phải nằm trong "Không làm trong MVP".
- Mỗi BR được ít nhất một story tham chiếu. Mỗi mã BR mà story tham chiếu tồn tại thật.
- BR có hành vi riêng (tự động sau N ngày, bên thứ hai hủy, khóa hoặc tạm ngưng) thì có kịch bản kiểm thử hành vi đó, không chỉ được liệt kê trong "Quy tắc liên quan".
- Mỗi ô có `*` trong ma trận RBAC có BR hoặc cột "Ràng buộc" giải thích điều kiện.
- Quyền trong RBAC không mâu thuẫn với BR. Ví dụ RBAC cho sửa nhưng BR chỉ cho phản hồi, hoặc BR cho một vai trò làm việc mà RBAC ghi `-`. Cột "Ràng buộc" mô tả khớp với ký hiệu `CRUD` của dòng đó.
- Mỗi vai trò trong story có trong `rbac-matrix.md`.
- Một dòng RBAC không gộp các tài nguyên có quyền khác nhau.
- Sự kiện mà một bên khác phải xử lý (yêu cầu mới, chờ duyệt, bị báo cáo, khiếu nại mới) có loại thông báo gửi cho bên đó.
- Vai trò hoặc thực thể có thể bị khóa, tạm ngưng hoặc vô hiệu hóa (tài khoản, cửa hàng) có trạng thái thể hiện việc đó, nếu một vai trò khác có quyền "quản lý" nó. Có BR nói rõ hệ quả lên dữ liệu liên quan.
- Ví dụ, story và BR không mâu thuẫn nhau về giới hạn số lượng (ví dụ quy tắc cho 1 mã mỗi đơn con, story lại chặn 2 mã trong một lượt checkout nhiều đơn con).

### Story và tiêu chí chấp nhận

- **INVEST:** mỗi story một vai trò chính và một mục tiêu. Story gộp từ 2 vai trò hoặc từ 3 tính năng trở lên thì đánh dấu, đề xuất cách tách.
- Mỗi story có ít nhất một kịch bản thành công và một kịch bản bị chặn.
- Mỗi tính năng nêu trong tiêu đề hoặc "Tôi muốn" của story có kịch bản tương ứng.
- Mỗi kịch bản kiểm thử một hành vi. Chuỗi When và And chạy cả luồng nhiều bước, hoặc gộp hai hành vi bằng "hoặc", thì đề xuất tách.
- Mỗi kịch bản có đủ `Given`, `When`, `Then`. Điều kiện "nếu ... thì" viết trong `When` hoặc `And` là dấu hiệu cần tách kịch bản.
- Phần Then kiểm tra được. Cụm mơ hồ như "mã lỗi phù hợp", "thông báo rõ", "không khẳng định chính xác", hoặc hai mã lỗi nối bằng "hoặc" phải thay bằng kết quả cụ thể: một mã `400`, `401`, `403`, `404`, `409`, trạng thái mới, dữ liệu trả về.
- **Ưu tiên có phân tầng.** Nếu từ 80% story trở lên cùng một mức ưu tiên thì đánh dấu.
- Có story cho các luồng nền mà sản phẩm nào cũng cần nếu nằm trong phạm vi: đăng ký, đăng nhập, quên mật khẩu, hồ sơ cá nhân.

### Phạm vi

- Lộ trình theo giai đoạn trong `PRODUCT.md` khớp với "MVP phải có". Tính năng được xếp vào giai đoạn sau mà vẫn nằm trong MVP hoặc vẫn là ưu tiên cao nhất thì đánh dấu.
- Tính năng cần năng lực ngoài mục tiêu đã nêu của dự án (ví dụ dự án phục vụ vị trí backend mà MVP phụ thuộc thị giác máy tính) thì đánh dấu là **rủi ro phạm vi**, không tự cắt.

## Mẫu hỏi ngược

| Mẫu | Câu hỏi gợi ý |
| --- | --- |
| Luồng giao nhau | Một thao tác tạo ra nhiều bản ghi (tách đơn, tách lịch, chia nhóm) thì tiền, phí, mã giảm giá, giữ chỗ chia cho từng bản ghi thế nào? Hủy một bản ghi con thì phần chung xử lý ra sao? |
| Một phần | Trả hoặc hủy một phần (một món trong đơn, một buổi trong gói) có được không? Trạng thái cấp cha thể hiện thế nào? |
| Bên kia im lặng | Bên phải hành động không phản hồi sau bao lâu thì hệ thống tự làm gì? |
| Thời hạn | Mỗi quyền đổi ý (hủy, trả, khiếu nại, sửa) kéo dài bao lâu? Hết hạn thì trạng thái nào thành cuối? |
| Tiền | Mỗi phương thức thanh toán đổi sang đã trả ở thời điểm nào? Ai hoàn tiền, hoàn bao nhiêu, lượt dùng mã có được trả lại không? |
| Tài nguyên giới hạn | Tồn kho, chỗ, suất bị giữ khi nào, trừ thật khi nào, trả lại khi nào? Hai người cùng lấy phần cuối thì sao? |
| Sửa sau khi đã dùng | Bên bán sửa dữ liệu đang được dùng (đang bán, đang trong đơn, đang chờ duyệt) thì bản ghi cũ ra sao, có phải duyệt lại không? |
| Xóa | Dữ liệu đã có quan hệ (đơn, đánh giá, thanh toán) bị xóa thì xóa cứng hay ẩn? Ai còn xem được? |
| Nhiều vai trò | Một tài khoản giữ nhiều vai trò thì có tự thao tác lên dữ liệu của chính mình ở vai trò kia được không (tự mua hàng của mình, tự đánh giá)? |
| Lạm dụng | Ai được báo cáo, khiếu nại? Giới hạn số lần? Bên bị khiếu nại có quyền gì? Khiếu nại khác yêu cầu trả hàng ở điểm nào? |
| Dịch vụ ngoài lỗi | AI, cổng thanh toán, dịch vụ lưu file lỗi hoặc chậm thì luồng nào vẫn chạy, luồng nào dừng, người dùng thấy gì? |
| Dữ liệu riêng tư | Ai xem được dữ liệu nhạy cảm, có chia sẻ công khai không, chia sẻ kiểu gì, thu hồi thế nào? |
