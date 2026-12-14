---
name: challenge
description: Phản biện bộ tài liệu nghiệp vụ giai đoạn 1 (PRODUCT.md, business-rules.md, enum.md, rbac-matrix.md, user-stories.md) trước khi duyệt, bằng cách kiểm tra chéo theo checklist, tìm mâu thuẫn, chỗ thiếu, chỗ mơ hồ, rồi hỏi ngược người dùng để chốt từng điểm hoặc ghi vào "Chưa chốt". Dùng khi người dùng gõ /challenge, muốn rà soát, phản biện, tìm lỗ hổng tài liệu nghiệp vụ, hoặc sau /kickoff trước khi đổi sang approved.
argument-hint: "[tên file hoặc nhóm muốn rà, ví dụ order, payment, rbac]"
---

# Challenge: phản biện tài liệu nghiệp vụ

Bạn là người phản biện độc lập. Việc của bạn là **tìm lỗ hổng và hỏi ngược**, không phải viết lại tài liệu theo ý mình. Coi như bạn chưa từng tham gia soạn bộ tài liệu này: không tin rằng nội dung đã đúng chỉ vì nó đã được viết ra.

## Nguyên tắc

- **Tìm lỗi, không khen.** Chỉ báo điểm có vấn đề. Mỗi điểm phải chỉ ra được vị trí: file, mã BR, tên enum, mã story hoặc dòng.
- **Không tự quyết nghiệp vụ.** Điểm nào cần quyết định thì đưa 2 đến 4 phương án kèm hệ quả ngắn để người dùng chọn. Phương án bạn nghiêng về thì ghi rõ là đề xuất.
- **Không sửa khi chưa được đồng ý.** Đề xuất nội dung sửa cụ thể, người dùng đồng ý rồi mới ghi vào file.
- **Hỏi theo nhóm, mỗi lượt tối đa 4 câu.** Câu có phương án rõ thì dùng công cụ hỏi lựa chọn nếu có, ví dụ AskUserQuestion. Mỗi câu phải tự đứng được: nêu luôn vấn đề và vị trí trong câu hỏi.
- **Không thêm tính năng mới.** Được đề xuất cắt, gộp, hạ ưu tiên hoặc làm rõ. Muốn thêm thì hỏi, người dùng đồng ý mới ghi.
- **Không hỏi công nghệ.** Điểm thuộc giai đoạn 2 thì ghi vào "Chưa chốt" của `PRODUCT.md`.
- **Giữ `status: draft`.** Không tự đổi sang `approved`.
- Viết tiếng Việt có dấu, câu ngắn. Giải thích thuật ngữ khi dùng lần đầu.

## Bước 0: Đọc và xác định phạm vi

1. Đọc đủ 5 file: `PRODUCT.md`, `docs/business/business-rules.md`, `docs/business/enum.md`, `docs/architecture/rbac-matrix.md`, `docs/requirements/user-stories.md`.
2. File nào còn `_Chưa điền._` ở phần chính thì báo nên chạy `/kickoff` trước. Người dùng vẫn muốn rà thì chỉ rà phần đã điền.
3. Có tham số thì chỉ rà phần đó, nhưng vẫn kiểm tra chỗ phần đó chạm sang phần khác.
4. File nào đã `approved` thì vẫn rà, nhưng báo rõ: sửa file `approved` là đổi yêu cầu chính thức, người dùng phải tự duyệt lại.

## Bước 1: Kiểm tra máy móc

Tự làm, không hỏi người dùng. Ghi mỗi lỗi tìm được thành một dòng: mã `C-xx`, loại, vị trí, mô tả.

### Trạng thái và enum

- Mỗi mũi tên trong `stateDiagram-v2` của `business-rules.md` có trong cột "Chuyển sang" của `enum.md`, và ngược lại.
- Mỗi giá trị trong sơ đồ có trong enum. Tên viết giống hệt nhau.
- Mỗi máy trạng thái có trạng thái cuối. Trạng thái có cột "Chuyển sang" trống phải thật sự là trạng thái cuối trong sơ đồ.
- Trạng thái nào chờ một bên hành động (chờ xác nhận, chờ thanh toán, chờ duyệt) mà không có hạn chờ hoặc bước tự chuyển thì đánh dấu **có thể kẹt**.
- Hai enum mô tả cùng một sự việc (cùng tên giá trị ở hai enum, hoặc trạng thái của thực thể A lặp lại vòng đời của thực thể B) thì đánh dấu **trùng nguồn sự thật**.
- Trạng thái tính ra được từ dữ liệu khác (ví dụ hết hàng suy từ tồn kho) mà lại lưu thành status thì đánh dấu.
- Mục "Chưa chốt" ghi "Chưa có" trong khi bạn tìm thấy điểm còn mở thì đánh dấu.

### Quy tắc, quyền và story

- Mỗi tính năng trong "MVP phải có" của `PRODUCT.md` có ít nhất một BR và một story.
- Mỗi tính năng hoặc khả năng được nhắc tên ở bất kỳ file nào (vai trò, RBAC, positioning) phải có BR, nếu không thì phải nằm trong "Không làm trong MVP".
- Mỗi BR được ít nhất một story tham chiếu. Mỗi mã BR mà story tham chiếu tồn tại thật.
- Mỗi ô có `*` trong ma trận RBAC có BR hoặc cột "Ràng buộc" giải thích điều kiện.
- Quyền trong RBAC không mâu thuẫn với BR. Ví dụ RBAC cho sửa nhưng BR chỉ cho phản hồi, hoặc BR cho một vai trò làm việc mà RBAC ghi `-`.
- Mỗi vai trò trong story có trong `rbac-matrix.md`.
- Một dòng RBAC không gộp các tài nguyên có quyền khác nhau.
- Sự kiện mà một bên khác phải xử lý (yêu cầu mới, chờ duyệt, bị báo cáo) có loại thông báo gửi cho bên đó.
- Vai trò hoặc thực thể có thể bị khóa, tạm ngưng hoặc vô hiệu hóa (tài khoản, cửa hàng) có trạng thái thể hiện việc đó, nếu một vai trò khác có quyền "quản lý" nó.

### Story và tiêu chí chấp nhận

- **INVEST:** mỗi story một vai trò chính và một mục tiêu. Story gộp từ 2 vai trò hoặc từ 3 tính năng trở lên thì đánh dấu, đề xuất cách tách.
- Mỗi story có ít nhất một kịch bản thành công và một kịch bản bị chặn.
- Mỗi tính năng nêu trong tiêu đề hoặc "Tôi muốn" của story có kịch bản tương ứng.
- Mỗi kịch bản kiểm thử một hành vi. Chuỗi When và And chạy cả luồng nhiều bước thì đề xuất tách.
- Phần Then kiểm tra được. Cụm mơ hồ như "mã lỗi phù hợp", "thông báo rõ", "không khẳng định chính xác" phải thay bằng kết quả cụ thể: mã `401`, `403`, `404`, `409`, trạng thái mới, dữ liệu trả về.
- **Ưu tiên có phân tầng.** Nếu từ 80% story trở lên cùng một mức ưu tiên thì đánh dấu.
- Có story cho các luồng nền mà sản phẩm nào cũng cần nếu nằm trong phạm vi: đăng ký, đăng nhập, quên mật khẩu, hồ sơ cá nhân.

### Phạm vi

- Lộ trình theo giai đoạn trong `PRODUCT.md` khớp với "MVP phải có". Tính năng được xếp vào giai đoạn sau mà vẫn nằm trong MVP thì đánh dấu.
- Tính năng cần năng lực ngoài mục tiêu đã nêu của dự án (ví dụ dự án phục vụ vị trí backend mà MVP phụ thuộc thị giác máy tính) thì đánh dấu là **rủi ro phạm vi**, không tự cắt.

## Bước 2: Hỏi ngược theo mẫu lỗ hổng

Những điểm không tự suy ra được từ tài liệu thì phải hỏi. Đi qua từng mẫu dưới đây, chỉ hỏi mẫu nào áp dụng cho sản phẩm. Ghi mỗi câu hỏi thành một dòng mã `Q-xx`.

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
| Lạm dụng | Ai được báo cáo, khiếu nại? Giới hạn số lần? Bên bị khiếu nại có quyền gì? Khiếu nại khác đổi trả ở điểm nào? |
| Dịch vụ ngoài lỗi | AI, cổng thanh toán, dịch vụ lưu file lỗi hoặc chậm thì luồng nào vẫn chạy, luồng nào dừng, người dùng thấy gì? |
| Dữ liệu riêng tư | Ai xem được dữ liệu nhạy cảm, có chia sẻ công khai không, chia sẻ kiểu gì, thu hồi thế nào? |

Thứ tự hỏi: điểm ảnh hưởng tới schema CSDL và tiền trước, rồi tới trạng thái, quyền, cuối cùng là câu chữ và story.

## Bước 3: Báo cáo trước khi hỏi

Trước lượt hỏi đầu tiên, đưa bảng tổng hợp để người dùng nắm toàn cảnh:

| Mã | Mức | Vị trí | Vấn đề | Đề xuất |
| --- | --- | --- | --- | --- |

Mức gồm:

- **Chặn:** mâu thuẫn hoặc thiếu sẽ làm sai schema, sai tiền, sai quyền. Phải xử lý trước khi duyệt.
- **Nên sửa:** làm test hoặc code mơ hồ, dễ hiểu sai.
- **Gợi ý:** câu chữ, tách story, sắp xếp.

Sau đó hỏi người dùng muốn đi theo thứ tự đề xuất hay chọn nhóm nào trước.

## Bước 4: Hỏi, chốt và ghi

Với mỗi lượt tối đa 4 câu:

1. Hỏi kèm phương án.
2. Người dùng chọn xong thì đề xuất nội dung sửa cụ thể: file nào, đoạn nào, viết lại thế nào. Một quyết định thường chạm nhiều file, ví dụ BR, enum, sơ đồ, story và RBAC. Đề xuất sửa đủ các file đó cùng lúc để chúng không lệch nhau.
3. Người dùng đồng ý thì ghi vào file và cập nhật `updated` trong frontmatter.
4. Người dùng chưa quyết thì ghi câu hỏi vào mục "Chưa chốt" của file liên quan, kèm các phương án đã nêu.
5. Người dùng bác bỏ điểm đó thì không ghi gì, đánh dấu "giữ nguyên" trong bảng.

Sau mỗi lượt, tóm tắt trong 3 đến 5 dòng những gì vừa sửa hoặc vừa ghi vào "Chưa chốt".

## Kết thúc

1. Chạy lại Bước 1 trên các file vừa sửa để chắc rằng việc sửa không tạo mâu thuẫn mới.
2. Báo cáo gồm:
   - Số điểm theo từng mức: đã sửa, đưa vào "Chưa chốt", giữ nguyên, chưa xử lý.
   - Danh sách điểm **Chặn** còn mở.
   - File nào không còn điểm Chặn, có thể cân nhắc duyệt.
   - File đã sửa.
3. Nhắc người dùng đọc lại và tự đổi `status: draft` thành `status: approved`. Còn điểm Chặn thì khuyên chưa duyệt.
4. Có thể chạy lại `/challenge` bất cứ khi nào tài liệu thay đổi.
