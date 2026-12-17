---
status: approved
updated: 2026-12-17
---

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Một tài khoản `CUSTOMER` có thể đồng thời trở thành `SELLER` sau khi hoàn thành đăng ký mở cửa hàng và được `ADMIN` phê duyệt; các vai trò không loại trừ lẫn nhau.

- `GUEST`: Khách chưa đăng nhập; xem danh mục sản phẩm và cửa hàng, tìm kiếm/lọc/so sánh sản phẩm, xem chi tiết, hình ảnh và mô hình 3D sản phẩm, xem đánh giá, trải nghiệm không gian 3D mẫu và đăng ký tài khoản.
- `CUSTOMER`: Khách hàng có tài khoản; thực hiện mọi chức năng của `GUEST`, quản lý thông tin cá nhân và địa chỉ nhận hàng, tạo và quản lý nhiều không gian sống (bằng `GUIDED_SCAN`, `IMAGE_UPLOAD`, `MANUAL_BUILDER`), lưu và so sánh nhiều phương án thiết kế, đặt thử nội thất, dùng AI hỗ trợ thiết kế/tìm kiếm sản phẩm bằng hình ảnh/chọn sản phẩm theo phong cách và ngân sách, kiểm tra tương thích vật lý, quản lý yêu thích và giỏ hàng, chuyển sản phẩm từ bản thiết kế sang giỏ hàng, đặt hàng (không bắt buộc dùng AI/3D), thanh toán, theo dõi/hủy/trả hàng và hoàn tiền cho đơn hàng, đánh giá sản phẩm đã mua và đăng ký trở thành `SELLER`.
- `SELLER`: Nhà bán hàng (cá nhân hoặc doanh nghiệp); đăng ký mở cửa hàng kèm thông tin xác minh và chờ `ADMIN` phê duyệt; quản lý cửa hàng, sản phẩm, biến thể (màu sắc, chất liệu, kích thước, giá bán), hình ảnh và mô hình 3D gắn sản phẩm, tồn kho, mã giảm giá cấp cửa hàng; tiếp nhận và xử lý đơn hàng, quản lý giao hàng (cập nhật vận chuyển thủ công), xử lý hủy/trả hàng/hoàn tiền, phản hồi đánh giá và xem báo cáo doanh thu, hiệu quả kinh doanh.
- `ADMIN`: Quản trị viên vận hành nền tảng; quản lý tài khoản người dùng, xét duyệt đăng ký `SELLER`, quản lý và kiểm duyệt cửa hàng, quản lý danh mục và thương hiệu, kiểm duyệt sản phẩm/hình ảnh/mô hình 3D, tạo khuyến mãi toàn nền tảng, quản lý giao dịch, xử lý báo cáo vi phạm/khiếu nại, hỗ trợ giải quyết tranh chấp giữa `CUSTOMER` và `SELLER` và theo dõi thống kê, tình trạng hệ thống.

## Product Purpose

RENDVYN là nền tảng thương mại điện tử đa nhà bán hàng chuyên về nội thất, tích hợp AI và mô phỏng không gian 3D, giúp khách hàng trải nghiệm sản phẩm trong không gian sống trước khi quyết định mua hàng. RENDVYN không phải công cụ thiết kế nội thất đơn thuần mà là nền tảng thương mại điện tử lấy trải nghiệm không gian sống làm trung tâm.

- **Vấn đề của khách hàng được giải quyết:** Khó biết sản phẩm có vừa kích thước căn phòng hay không; khó hình dung trong không gian thực tế; khó phối màu sắc, kiểu dáng, phong cách; khó phát hiện va chạm, vật cản và diện tích sinh hoạt; mất thời gian tìm kiếm/so sánh nhiều cửa hàng; khó kiểm soát ngân sách cả phòng; tốn chi phí trả hàng/vận chuyển khi mua nhầm. (Khắc phục tình trạng thiết kế tham khảo tách rời khỏi hàng có sẵn để mua.)
- **Vấn đề của nhà bán hàng được giải quyết:** Khó giúp khách hàng hình dung sản phẩm trong không gian thật; tốn nhiều thời gian tư vấn kích thước/màu sắc/bố trí; mất khách do thiếu tự tin khi mua; phát sinh đơn trả hàng vì không phù hợp; khó tiếp cận khách ngoài phạm vi cửa hàng vật lý.

## Positioning

- **Thu thập không gian nhẹ và bảo mật:** Thay thế hoàn toàn việc tải lên và lưu trữ video căn phòng (dung lượng lớn, tốn chi phí lưu trữ, băng thông, thời gian xử lý và rủi ro quyền riêng tư) bằng **Guided Room Scan** qua camera thiết bị kết hợp **Image Upload** và **Manual Room Builder**.
- **Spatial Commerce làm khác biệt cốt lõi:** Liên kết trực tiếp mô hình nội thất 3D với sản phẩm và biến thể thực tế đang bán (hiển thị giá, tồn kho, phân biệt đồ đã sở hữu với đồ cần mua, tính tổng chi phí, cảnh báo hết hàng/đổi giá, đề xuất thay thế và chuyển sang giỏ hàng).
- **Linh hoạt khi mua sắm:** Khách hàng có thể mua sắm trực tiếp như sàn thương mại điện tử thông thường mà không bắt buộc phải sử dụng AI hay thiết kế 3D.
- **Vai trò của AI:**
  - Được làm: đánh giá chất lượng hình ảnh thu thập được; nhận diện tường, sàn, trần, cửa ra vào, cửa sổ và vật thể/nội thất hiện có; ước lượng chiều sâu và cấu trúc không gian; phát hiện khu vực chưa được quét đầy đủ; hỗ trợ tái dựng mô hình 3D; đề xuất cách bố trí nội thất, tìm kiếm sản phẩm bằng hình ảnh và lựa chọn sản phẩm thực tế theo phong cách, nhu cầu, ngân sách.
  - Không được làm: không được tự khẳng định kích thước căn phòng là chính xác tuyệt đối; không được tự tạo sản phẩm, giá bán hoặc thông số không có thật (chỉ đề xuất sản phẩm tồn tại trên nền tảng); không làm gián đoạn các chức năng thương mại điện tử thông thường khi AI không khả dụng.

## Scope

### MVP cốt lõi & mở rộng lộ trình

- **Thương mại điện tử đa nhà bán hàng (Giai đoạn 1 – MVP cốt lõi):** Quản lý danh mục, thương hiệu (`ADMIN`); đăng ký xác minh và duyệt mở cửa hàng (`SELLER`/`ADMIN`); kiểm duyệt sản phẩm, hình ảnh và mô hình 3D (`ADMIN`); quản lý sản phẩm, biến thể (màu sắc, chất liệu, kích thước, giá bán), hình ảnh và mô hình 3D; tìm kiếm, lọc, so sánh, sắp xếp, phân trang; yêu thích; tồn kho giữ chỗ (`reservedStock`) và giải phóng khi hủy/hết hạn; giỏ hàng đa shop, địa chỉ nhận hàng 2 cấp, tách đơn theo `SELLER`, snapshot giá/giảm giá, chống trùng lặp; hỗ trợ `COD` và `ONLINE_SANDBOX` với hoàn tiền toàn phần/một phần; vòng đời đơn hàng, trả hàng theo món, tranh chấp, mã giảm giá `SHOP`/`PLATFORM`, đánh giá 1–5 sao, thông báo và báo cáo thống kê.
- **Spatial Commerce & AI (Giai đoạn 2 – MVP cốt lõi):** Tạo và quản lý không gian sống 3D bằng **`Manual Room Builder`** cùng không gian 3D mẫu cho `GUEST`; liên kết mô hình 3D với sản phẩm/biến thể thật (`TO_BUY`) và khối đồ hiện có (`OWNED`), đặt thử, di chuyển, xoay, kiểm tra vượt kích thước/va chạm, cảnh báo hết hàng/đổi giá, tính tổng chi phí, AI gợi ý bố trí/sản phẩm thay thế theo ngân sách và chuyển sang giỏ hàng.
- **Tái dựng không gian từ ảnh & quét camera (Giai đoạn 3 – Mở rộng sau MVP cốt lõi):** Tái dựng không gian qua `Image Upload` và `Guided Room Scan` (tự lọc khung hình mờ/thiếu sáng/trùng lặp, kiểm tra độ bao phủ góc nhìn, nén và chỉ gửi khung hình cần thiết, tuyệt đối không tải lên video); theo dõi trạng thái xử lý, xác nhận/điều chỉnh kích thước tham chiếu, tìm kiếm bằng hình ảnh và tự động xóa ảnh tạm khi hết hạn.

### Không làm trong MVP

- Chức năng tải lên và lưu trữ video căn phòng (loại bỏ hoàn toàn ở mọi giai đoạn).
- Chia sẻ hoặc công khai không gian sống 3D của khách hàng (trong MVP chỉ có không gian 3D mẫu do `ADMIN` tạo; mọi không gian của `CUSTOMER` đều riêng tư).
- Đổi hàng sang sản phẩm hoặc biến thể khác (Exchange) — MVP chỉ hỗ trợ trả hàng và hoàn tiền.
- Dịch vụ lắp đặt nội thất.
- Giao dịch tiền thật, ví điện tử nội bộ, đối soát và giải ngân tự động cho nhà bán hàng.
- Flash Sale, hệ thống khuyến mãi kết hợp nhiều tầng, chương trình khách hàng thân thiết / tích điểm thành viên.
- Tích hợp API đơn vị vận chuyển thực tế và theo dõi vị trí đơn hàng bằng GPS.
- Livestream bán hàng, Affiliate Marketing, chat trực tiếp giữa khách hàng và nhà bán hàng.
- Dịch vụ tài chính, trả góp và đăng ký thuê bao trả phí.
- CMS quản lý chính sách/quy định động (nội dung chính sách hiển thị dạng tĩnh hoặc ngoài phạm vi MVP).

### Mốc thời gian

- **Tính chất dự án:** Dự án **nhóm 3 thành viên Fullstack**, định hướng xây dựng sản phẩm có khả năng ứng dụng thực tế, phục vụ đồ án thực tập doanh nghiệp và portfolio.
- **Mốc thời gian thực hiện (1–2 tháng):**
  - _Tháng 1 (Tuần 1–4) – Giai đoạn 1 (`P0` – MVP cốt lõi):_ hoàn thiện hạ tầng chung và toàn bộ nền tảng thương mại điện tử đa nhà bán hàng (`auth`, `users`, `shops`, `catalog`, `cart`, `promotions`, `orders`, `payments`, `returns`, `disputes`, `reviews`, `notifications`, `reports`, `scheduler`).
  - _Tháng 2 (Tuần 5–8) – Giai đoạn 2 (`P1` – Spatial Commerce & AI):_ hoàn thiện tạo phòng 3D thủ công (`Manual Room Builder`), không gian 3D mẫu, đặt thử nội thất, kiểm tra tương thích vật lý, AI gợi ý theo ngân sách và chuyển bản thiết kế sang giỏ hàng.
  - _Giai đoạn 3 (`P2` – Mở rộng sau `P1` nếu còn thời gian):_ `Image Upload` và `Guided Room Scan` (thu thập khung hình qua camera, tuyệt đối không dùng video) cùng tìm kiếm bằng hình ảnh.

## Operating Context

- **Thiết bị hỗ trợ:** Web responsive (máy tính cho TMĐT, quản trị, thiết kế 3D; trình duyệt di động có camera cho `Guided Room Scan`).
- **Ngôn ngữ hiển thị:** Tiếng Việt.
- **Tiền tệ:** `VND`.
- **Múi giờ hiển thị:** `UTC+7` (dữ liệu thời gian lưu chuẩn `UTC`).
- **Stack kỹ thuật (tóm tắt):** Next.js (App Router) + NestJS + TypeScript + Prisma + PostgreSQL + Stripe Test Mode (chi tiết tại [STACK.md](STACK.md)).

## Capabilities and Constraints

### Năng lực cốt lõi

- Tái dựng không gian 3D từ căn phòng thật có hướng dẫn mà không cần tạo hoặc tải lên file video.
- Kiểm tra tính tương thích vật lý (kích thước, va chạm) giữa sản phẩm nội thất và không gian đã được khách hàng xác nhận.
- Kết nối trực tiếp từ bản thiết kế không gian 3D (Spatial Commerce) sang giỏ hàng, tách đơn đa nhà bán hàng và đặt mua sản phẩm.

### Ràng buộc sản phẩm

- Không tải lên video gốc và không lưu trữ file video trên máy chủ, cơ sở dữ liệu hoặc dịch vụ lưu trữ đám mây.
- Chỉ gửi những khung hình cần thiết phục vụ tái dựng không gian; hình ảnh quét phòng chỉ lưu tạm thời trong thời gian xử lý hoặc thực hiện lại tác vụ thất bại và tự động xóa khi hết thời hạn lưu trữ.
- Chỉ lưu lâu dài mô hình 3D, dữ liệu cấu trúc căn phòng và bản thiết kế của khách hàng; mọi không gian sống 3D và hình ảnh quét phòng của khách hàng luôn riêng tư trong MVP, không công khai; khách hàng có quyền xóa không gian sống và dữ liệu liên quan.
- Trong bản thiết kế, chỉ các sản phẩm cần mua (`TO_BUY`) liên kết với sản phẩm và biến thể thực tế đang bán; đồ đã sở hữu (`OWNED`) là khối hình đại diện theo kích thước do khách hàng nhập hoặc nhận diện trong phòng.
- Kích thước mô hình 3D của sản phẩm phải tương ứng với thông số thực tế của sản phẩm đang bán.
- Khách hàng phải xác nhận hoặc bổ sung kích thước thực tế trước khi hệ thống kiểm tra tính tương thích vật lý của nội thất.
- AI chỉ được đề xuất sản phẩm tồn tại trên nền tảng (không tự tạo sản phẩm, giá bán hoặc thông số không có thật). AI không khả dụng không được làm gián đoạn các chức năng thương mại điện tử thông thường và thiết kế thủ công; không bắt buộc sử dụng AI hoặc thiết kế 3D mới được mua hàng.
- Không cho phép đặt mua vượt quá số lượng tồn kho khả dụng; kiểm tra lại giá bán và tồn kho trước khi xác nhận đơn; tồn kho dùng cơ chế giữ chỗ (`reservedStock`) cho cả đơn `COD` và `ONLINE_SANDBOX` và chỉ trừ thật `totalStock` khi bàn giao vận chuyển; hàng đã bàn giao đơn vị vận chuyển chỉ nhập lại kho khi thực tế hoàn về.
- Một lượt checkout nhiều đơn con dùng chung một giao dịch `ONLINE_SANDBOX`, còn `COD` tạo một giao dịch riêng cho từng đơn con; đơn thanh toán online chỉ hiển thị cho `SELLER` xác nhận sau khi `PaymentStatus = PAID`.
- Thay đổi thông tin/giá sản phẩm sau thời điểm đặt không làm ảnh hưởng đến đơn hàng đã tạo; ngăn chặn tạo đơn hàng và ghi nhận giao dịch thanh toán trùng lặp.
- Một tài khoản có thể giữ đồng thời vai trò `CUSTOMER` và `SELLER` sau khi được duyệt cửa hàng; nhà bán hàng chỉ quản lý dữ liệu thuộc cửa hàng của mình.

### Ràng buộc quy trình nhóm

- **Đội hình & phân công:** Nhóm **3 thành viên Fullstack**, chia việc linh hoạt theo từng task issue (khung thời gian **1–2 tháng**), không khóa cứng một người một vùng sau khi xong phần khởi tạo chung.
- **Quản lý task/issue:** Không chia Milestone; toàn bộ đầu việc quản lý bằng task issue đặt tên theo mẫu `[Loại task] Tên task` với bộ tiền tố `[SETUP]`, `[DB]`, `[FEATURE]`, `[UI]`, `[TEST]`, `[FIX]`, `[DOCS]`.
- **Quy trình Git & Review PR:** Làm việc trên nhánh `feature/<tên>`, `fix/<tên>`, `docs/<tên>`, `chore/<tên>`; cấm push trực tiếp lên `main`; mỗi PR cần tối thiểu **1 thành viên khác duyệt** và vượt qua CI + [Definition of Done](docs/standards/definition-of-done.md) trước khi merge.
- **Quyền chạy CSDL & migration:** Mỗi thành viên tự chạy Docker PostgreSQL local; chỉ **1 thành viên (DB Lead)** được chạy `prisma migrate deploy` trên DB chung/production sau khi PR schema đã được duyệt.

## Success Metrics

Phiên bản đầu tiên thành công khi người dùng hoàn thành quy trình từ tạo không gian sống đến nhận hàng theo các tiêu chí:

- **Khách hàng:** đăng ký/đăng nhập/quản lý tài khoản; tìm kiếm/so sánh/xem sản phẩm từ nhiều cửa hàng; quét hoặc tạo phòng 3D không cần video; bố trí, di chuyển, xoay, thêm/xóa nội thất thực tế; nhận cảnh báo vượt kích thước/va chạm; yêu cầu AI đề xuất theo kích thước, phong cách, ngân sách; lưu/chỉnh sửa thiết kế; xem tổng chi phí; chuyển sản phẩm sang giỏ hàng, đặt hàng, thanh toán và theo dõi đơn hàng (hoặc mua trực tiếp không qua AI/3D).
- **Nhà bán hàng:** đăng ký và được duyệt mở cửa hàng; đăng bán sản phẩm kèm thông số kích thước và mô hình 3D; quản lý giá, biến thể, tồn kho; tiếp nhận và xử lý đơn hàng; theo dõi kết quả kinh doanh.
- **Quản trị viên:** quản lý người dùng và nhà bán hàng; kiểm duyệt sản phẩm/mô hình 3D; theo dõi đơn hàng và giao dịch; xử lý báo cáo vi phạm và tranh chấp.
- **Nghiệp vụ cốt lõi & kỹ thuật tái dựng:** sản phẩm đặt trong 3D liên kết đúng biến thể thực tế và đúng kích thước; hệ thống chỉ tiếp nhận khung hình cần thiết; theo dõi được trạng thái xử lý; kiểm tra lại giá và tồn kho trước khi chốt đơn; không bán vượt tồn kho; dữ liệu riêng tư được bảo vệ.
- **Kịch bản demo trọng tâm:** Khách hàng tạo phòng ngủ, nhập kích thước và ngân sách 15 triệu đồng, yêu cầu AI đề xuất bố trí theo phong cách tối giản; hệ thống chọn sản phẩm thật từ nhiều cửa hàng, hiển thị 3D, kiểm tra tương thích và tổng chi phí; khách hàng chỉnh sửa, chuyển vào giỏ hàng, đặt hàng và nhà bán hàng tiếp nhận đơn tương ứng.

## Brand Commitments

Tôn vinh không gian sống và chất liệu thật (*"Bước vào một căn hộ mới: sáng, gọn, mọi món đồ đều có chỗ"*); giao diện tối giản hơi lạnh (`~85%` nền trắng/xám) để căn phòng và sản phẩm giữ vai trò trung tâm, không phủ màu lên ảnh sản phẩm, không phóng đại hay vẽ thêm sản phẩm không có thật.

## Product Principles

1. **Căn phòng và sản phẩm là nhân vật chính:** giao diện lùi lại nhường chỗ cho gỗ, vải và ánh sáng thật.
2. **Giải quyết băn khoăn trước khi trang trí:** ưu tiên trả lời nhanh câu hỏi có vừa không, đặt ở đâu, phối màu ra sao, giao hàng thế nào.
3. **Con số rõ ràng:** giá bán, kích thước, tồn kho và phí vận chuyển luôn minh bạch, không giấu sau hiệu ứng.
4. **Đặc sắc đúng chỗ:** trang chủ và phòng 3D ấn tượng; trang mua sắm nhanh và yên; trang quản lý gọn gàng.

## Accessibility & Inclusion

Đạt chuẩn tương phản màu tối thiểu **WCAG AA** (`4.5:1` cho chữ thường, `3:1` cho chữ lớn và icon mang nghĩa); nút và ô nhập có vùng chạm tối thiểu `44px`; hỗ trợ thao tác bàn phím cơ bản (`Tab`, `Esc` đóng hộp thoại, focus nhìn thấy được); nút chỉ có icon phải có nhãn truy cập; tôn trọng chế độ giảm chuyển động của hệ điều hành và dùng font hỗ trợ đầy đủ dấu tiếng Việt (`Be Vietnam Pro`).

## Evidence on Hand

- Quy tắc nghiệp vụ: [docs/business/business-rules.md](docs/business/business-rules.md)
- Trạng thái và enum: [docs/business/enum.md](docs/business/enum.md)
- Vai trò và quyền: [docs/architecture/rbac-matrix.md](docs/architecture/rbac-matrix.md)
- User stories: [docs/requirements/user-stories.md](docs/requirements/user-stories.md)

## Chưa chốt

- Các hạng mục công nghệ còn mở (thư viện 3D, lưu file 3D & ảnh quét phòng tạm TTL, nhà cung cấp AI/DB/Email cụ thể, cơ chế tìm kiếm bằng hình ảnh) — theo dõi tại [STACK.md](STACK.md).
