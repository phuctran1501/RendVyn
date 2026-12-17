---
status: approved
updated: 2026-12-17
---

# User stories và tiêu chí chấp nhận

Yêu cầu nhìn từ phía người dùng. Mỗi story viết theo chuẩn INVEST (độc lập, nhỏ gọn, kiểm thử được). Tiêu chí chấp nhận viết bằng Gherkin để kiểm thử tự động và nghiệm thu; mỗi `Scenario` kiểm tra một hành vi cụ thể.

Mức ưu tiên khớp lộ trình 3 giai đoạn của sản phẩm:
- `P0`: Giai đoạn 1 – Nền tảng thương mại điện tử (cốt lõi).
- `P1`: Giai đoạn 2 – Spatial Commerce và AI (`Manual Room Builder`, đặt thử nội thất, kiểm tra tương thích, đề xuất AI).
- `P2`: Giai đoạn 3 – Tái dựng không gian nâng cao (`Guided Room Scan`, `Image Upload`).

## Danh sách story

### US-01: Tạo không gian 3D bằng Guided Room Scan

- **Là:** `CUSTOMER`
- **Tôi muốn:** Quét căn phòng bằng camera theo hướng dẫn mà không cần tải lên file video
- **Để:** Hệ thống chỉ thu thập khung hình cần thiết và hỗ trợ tái dựng mô hình 3D
- **Ưu tiên:** P2
- **Quy tắc liên quan:** BR-ROOM-01, BR-ROOM-02, BR-ROOM-03, BR-ROOM-04, BR-DATA-01

```gherkin
Scenario: Quét phòng thành công bằng Guided Room Scan không dùng video
  Given khách hàng đã đăng nhập và tạo không gian sống mới với phương thức GUIDED_SCAN
  And khách hàng cấp quyền truy cập camera
  When khách hàng di chuyển camera thu thập đủ các góc phòng đạt chất lượng
  Then hệ thống loại bỏ khung hình mờ, thiếu sáng, trùng lặp (REJECTED_QUALITY)
  And hệ thống chỉ nén và gửi các khung hình đã chọn mà không tải lên file video
  And trạng thái không gian chuyển sang PROCESSING

Scenario: Chuyển phương thức khi từ chối cấp quyền camera
  Given khách hàng chọn tạo không gian sống bằng phương thức GUIDED_SCAN
  When khách hàng từ chối cấp quyền camera
  Then hệ thống thông báo không truy cập được camera
  And giữ nguyên không gian đã tạo để chuyển sang IMAGE_UPLOAD hoặc MANUAL_BUILDER

Scenario: Yêu cầu quét bổ sung khi thiếu góc nhìn hoặc chất lượng ảnh chưa đạt
  Given không gian sống đang ở trạng thái CAPTURING với phương thức GUIDED_SCAN
  When hệ thống phát hiện thiếu góc nhìn hoặc khung hình chưa đạt chất lượng
  Then trạng thái không gian chuyển sang NEEDS_MORE_INPUT
  And hệ thống hiển thị hướng dẫn quét bổ sung ngay trên giao diện mà không tạo thông báo spam trên chuông
```

### US-02: Tạo không gian 3D bằng Image Upload

- **Là:** `CUSTOMER`
- **Tôi muốn:** Tải lên nhiều ảnh chụp căn phòng từ nhiều góc độ
- **Để:** Tạo được không gian sống 3D khi không quét camera trực tiếp
- **Ưu tiên:** P2
- **Quy tắc liên quan:** BR-ROOM-01, BR-DATA-01

```gherkin
Scenario: Tạo không gian thành công bằng Image Upload
  Given khách hàng đã tạo không gian sống ở trạng thái DRAFT với phương thức IMAGE_UPLOAD
  When khách hàng tải lên tập hợp hình ảnh đạt chất lượng từ nhiều góc độ
  Then hệ thống lưu tạm hình ảnh ở trạng thái STORED_TEMPORARILY
  And chuyển trạng thái không gian sang PROCESSING

Scenario: Chặn tải lên file video thay cho hình ảnh
  Given khách hàng đang ở bước tải dữ liệu cho phương thức IMAGE_UPLOAD
  When khách hàng chọn tải lên file video căn phòng
  Then hệ thống từ chối yêu cầu với mã lỗi 400
  And không có file video nào được tải lên hoặc lưu trữ
```

### US-03: Theo dõi trạng thái xử lý, xác nhận kích thước và lưu không gian 3D

- **Là:** `CUSTOMER`
- **Tôi muốn:** Theo dõi trạng thái tái dựng 3D, xác nhận kích thước thực tế và lưu lại không gian
- **Để:** Có mô hình căn phòng chính xác phục vụ thiết kế nội thất
- **Ưu tiên:** P2
- **Quy tắc liên quan:** BR-ROOM-05, BR-AI-02, BR-AI-03, BR-DATA-02

```gherkin
Scenario: Xác nhận kích thước mô hình 3D và xóa ảnh đầu vào tạm thời
  Given không gian sống đã tái dựng xong và đang ở trạng thái PENDING_CONFIRMATION
  When khách hàng xác nhận hoặc điều chỉnh kích thước, cấu trúc và lưu lại
  Then trạng thái không gian chuyển sang CONFIRMED
  And các hình ảnh đầu vào tạm thời chuyển sang PURGED khi không còn cần xử lý

Scenario: Yêu cầu nhập kích thước tham chiếu tại bước xác nhận
  Given không gian ở trạng thái PENDING_CONFIRMATION nhưng AI chưa xác định được kích thước thực tế
  When khách hàng cố nhấn xác nhận hoàn tất mà chưa nhập kích thước tham chiếu
  Then hệ thống từ chối chuyển sang CONFIRMED với mã lỗi 400
  And yêu cầu khách hàng nhập kích thước tham chiếu ngay tại màn hình xác nhận

Scenario: Thử lại khi tái dựng thất bại
  Given không gian sống ở trạng thái FAILED sau khi xử lý lỗi
  When khách hàng chọn thử lại quá trình tái dựng
  Then hệ thống chuyển trạng thái không gian về PROCESSING để xử lý lại
```

### US-04: Đặt thử nội thất và kiểm tra tương thích vật lý

- **Là:** `CUSTOMER`
- **Tôi muốn:** Đặt thử sản phẩm nội thất thật hoặc khối đồ đã sở hữu vào phòng 3D và kiểm tra kích thước, va chạm
- **Để:** Phát hiện kịp thời món đồ quá khổ hoặc vướng vật cản trước khi mua
- **Ưu tiên:** P1
- **Quy tắc liên quan:** BR-AI-04, BR-SPATIAL-01

```gherkin
Scenario: Kiểm tra kích thước và va chạm trên phòng đã xác nhận
  Given khách hàng có không gian sống ở trạng thái CONFIRMED
  When khách hàng đặt thử biến thể sản phẩm TO_BUY hoặc khối đồ OWNED vào phòng và chạy kiểm tra tương thích
  Then hệ thống trả về kết quả kiểm tra kích thước và cảnh báo va chạm dựa trên kích thước đã xác nhận

Scenario: Chặn kiểm tra tương thích vật lý khi phòng chưa xác nhận kích thước
  Given không gian sống đang ở trạng thái PENDING_CONFIRMATION
  When khách hàng gửi yêu cầu kiểm tra kích thước và va chạm vật lý
  Then hệ thống chặn kiểm tra với mã lỗi 409
  And yêu cầu khách hàng xác nhận kích thước phòng sang CONFIRMED trước
```

### US-05: Bảo vệ quyền riêng tư và xóa không gian sống

- **Là:** `CUSTOMER`
- **Tôi muốn:** Không gian sống của mình luôn riêng tư và có thể xóa không gian cùng dữ liệu liên quan
- **Để:** Bảo vệ tuyệt đối quyền riêng tư về nơi ở của bản thân
- **Ưu tiên:** P1
- **Quy tắc liên quan:** BR-DATA-03, BR-DATA-04

```gherkin
Scenario: Chặn người khác truy cập không gian sống riêng tư
  Given một CUSTOMER A đã lưu không gian sống 3D
  When GUEST hoặc CUSTOMER B gửi yêu cầu xem không gian hoặc ảnh quét của CUSTOMER A
  Then hệ thống từ chối với mã lỗi 401 cho GUEST hoặc 403 cho CUSTOMER B

Scenario: Chủ sở hữu xóa không gian sống và dữ liệu liên quan
  Given CUSTOMER sở hữu một không gian sống 3D
  When CUSTOMER gửi yêu cầu xóa không gian sống đó
  Then trạng thái không gian chuyển sang DELETED
  And mô hình 3D, phương án thiết kế và mọi ảnh tạm liên quan không còn truy cập được
```

### US-06: Đăng ký, đăng nhập và quản lý trạng thái tài khoản

- **Là:** `GUEST`, `CUSTOMER`, `ADMIN`
- **Tôi muốn:** Đăng ký, đăng nhập tài khoản (`GUEST`/`CUSTOMER`) và khóa hoặc mở khóa tài khoản vi phạm (`ADMIN`)
- **Để:** Bảo mật định danh và kiểm soát quyền truy cập toàn hệ thống
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AUTH-03

```gherkin
Scenario: Khách vãng lai đăng ký và đăng nhập tài khoản CUSTOMER thành công
  Given người dùng ở vai trò GUEST có thông tin đăng ký hợp lệ
  When người dùng đăng ký tài khoản CUSTOMER và thực hiện đăng nhập
  Then tài khoản được tạo ở trạng thái ACTIVE với vai trò CUSTOMER
  And người dùng nhận phiên đăng nhập hợp lệ

Scenario: ADMIN khóa và mở khóa tài khoản người dùng
  Given tài khoản của CUSTOMER đang ở trạng thái ACTIVE
  When ADMIN chuyển trạng thái tài khoản sang LOCKED hoặc mở lại sang ACTIVE
  Then hệ thống cập nhật UserStatus tương ứng trong cơ sở dữ liệu

Scenario: Chặn tài khoản bị khóa đăng nhập vào hệ thống
  Given một tài khoản đã bị ADMIN chuyển UserStatus sang LOCKED
  When chủ tài khoản đó gửi yêu cầu đăng nhập hoặc gọi API cần xác thực
  Then hệ thống từ chối truy cập với mã lỗi 403
```

### US-07: Đăng ký mở cửa hàng, duyệt và khóa cửa hàng

- **Là:** `CUSTOMER`, `ADMIN`
- **Tôi muốn:** Đăng ký mở cửa hàng từ tài khoản khách hàng (`CUSTOMER`) và duyệt hoặc tạm khóa cửa hàng (`ADMIN`)
- **Để:** Người dùng vừa mua sắm vừa bán hàng trên cùng tài khoản và nền tảng kiểm soát được chất lượng cửa hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AUTH-01, BR-CATALOG-05

```gherkin
Scenario: Nâng cấp CUSTOMER kiêm SELLER sau khi ADMIN duyệt cửa hàng
  Given tài khoản CUSTOMER gửi hồ sơ mở cửa hàng kèm thông tin xác minh (PENDING_APPROVAL)
  When ADMIN duyệt hồ sơ cửa hàng sang APPROVED
  Then tài khoản sở hữu đồng thời vai trò CUSTOMER và SELLER
  And cửa hàng được phép đăng bán sản phẩm và nhận thông báo SHOP_APPROVAL_UPDATED

Scenario: ADMIN tạm khóa cửa hàng vi phạm sang SUSPENDED
  Given một cửa hàng đang ở trạng thái APPROVED có sản phẩm đang mở bán và một đơn hàng cũ đang SHIPPING
  When ADMIN chuyển trạng thái cửa hàng sang SUSPENDED
  Then toàn bộ sản phẩm của cửa hàng bị ẩn khỏi sàn và chặn tạo đơn mới
  And các đơn hàng đã tạo trước đó vẫn tiếp tục luồng giao nhận bình thường

Scenario: Chặn SELLER chưa duyệt hoặc bị khóa đăng bán sản phẩm
  Given cửa hàng của SELLER đang ở trạng thái PENDING_APPROVAL hoặc SUSPENDED
  When SELLER gửi yêu cầu tạo sản phẩm mới
  Then hệ thống từ chối với mã lỗi 403
```

### US-08: Quản lý danh mục, sản phẩm, biến thể, mô hình 3D và kiểm duyệt

- **Là:** `ADMIN`, `SELLER`
- **Tôi muốn:** Quản lý danh mục/thương hiệu và kiểm duyệt sản phẩm (`ADMIN`); tạo/cập nhật sản phẩm, biến thể, mô hình 3D và tồn kho (`SELLER`)
- **Để:** Dữ liệu sản phẩm hiển thị chính xác kích thước 3D và không làm gián đoạn bán hàng khi chỉ sửa giá
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-CATALOG-01, BR-CATALOG-02, BR-CATALOG-06, BR-CATALOG-07, BR-INV-01

```gherkin
Scenario: SELLER tạo sản phẩm mới kèm biến thể dùng chung mô hình 3D và chờ ADMIN duyệt
  Given SELLER có cửa hàng ở trạng thái APPROVED
  When SELLER tạo sản phẩm mới kèm các biến thể màu sắc/chất liệu dùng chung mô hình 3D khớp kích thước thực
  Then sản phẩm được tạo ở trạng thái PENDING_REVIEW và cập nhật số lượng chờ duyệt trên Admin Dashboard

Scenario: ADMIN kiểm duyệt sản phẩm từ PENDING_REVIEW sang ACTIVE
  Given sản phẩm đang ở trạng thái PENDING_REVIEW
  When ADMIN duyệt sản phẩm sang trạng thái ACTIVE
  Then sản phẩm hiển thị bán công khai và SELLER nhận thông báo PRODUCT_APPROVAL_UPDATED

Scenario: Sửa giá hoặc tồn kho không ẩn sản phẩm khỏi sàn
  Given sản phẩm của SELLER đang ở trạng thái ACTIVE
  When SELLER chỉ cập nhật giá bán hoặc tồn kho của biến thể
  Then sản phẩm giữ nguyên trạng thái ACTIVE mà không chuyển về PENDING_REVIEW

Scenario: Chặn SELLER sửa sản phẩm của cửa hàng khác
  Given SELLER A đã đăng nhập hợp lệ
  When SELLER A gửi yêu cầu chỉnh sửa sản phẩm thuộc cửa hàng của SELLER B
  Then hệ thống từ chối với mã lỗi 403
```

### US-09: Tìm kiếm, so sánh sản phẩm, trải nghiệm không gian mẫu và yêu thích

- **Là:** `GUEST`, `CUSTOMER`
- **Tôi muốn:** Tìm kiếm, lọc, so sánh sản phẩm, xem mô hình 3D, trải nghiệm không gian 3D mẫu (`P1`) và lưu sản phẩm yêu thích (`CUSTOMER`)
- **Để:** Dễ dàng lựa chọn sản phẩm phù hợp trước khi đưa vào thiết kế hoặc mua hàng
- **Ưu tiên:** P0 *(riêng phần không gian 3D mẫu công khai thuộc P1 – Giai đoạn 2)*
- **Quy tắc liên quan:** BR-CATALOG-03, BR-CATALOG-04, BR-AI-01

```gherkin
Scenario: Tìm kiếm, lọc, so sánh sản phẩm và xem chi tiết (P0)
  Given hệ thống có các sản phẩm ACTIVE thuộc nhiều cửa hàng
  When GUEST tìm kiếm, lọc, so sánh thông số kích thước sản phẩm hoặc mở trang chi tiết sản phẩm
  Then hệ thống hiển thị danh sách phân trang, chi tiết biến thể, thông số kích thước và đánh giá VISIBLE

Scenario: Trải nghiệm không gian 3D mẫu công khai (P1)
  Given hệ thống có không gian 3D mẫu công khai do ADMIN tạo
  When GUEST mở trang danh sách không gian 3D mẫu (/sample-rooms)
  Then hệ thống hiển thị không gian 3D mẫu tương tác kèm sản phẩm liên kết

Scenario: Chặn GUEST thêm sản phẩm vào danh sách yêu thích
  Given người dùng ở vai trò GUEST chưa đăng nhập
  When người dùng gửi yêu cầu thêm sản phẩm vào danh sách yêu thích
  Then hệ thống từ chối với mã lỗi 401
```

### US-10: Spatial Commerce, so sánh phương án thiết kế và AI đề xuất sản phẩm thật

- **Là:** `CUSTOMER`
- **Tôi muốn:** Lưu nhiều phương án thiết kế, phân biệt đồ `OWNED`/`TO_BUY`, nhận cảnh báo đổi giá/hết hàng và nhờ AI đề xuất bố trí theo ngân sách
- **Để:** Dự toán chính xác chi phí mua sắm và chọn phương án bố trí tối ưu
- **Ưu tiên:** P1
- **Quy tắc liên quan:** BR-AI-01, BR-AI-06, BR-SPATIAL-01, BR-SPATIAL-02, BR-SPATIAL-03, BR-SPATIAL-04, BR-SPATIAL-06

```gherkin
Scenario: AI đề xuất bố trí theo ngân sách và tính tổng chi phí chỉ cho sản phẩm TO_BUY
  Given phòng 3D ở trạng thái CONFIRMED có sẵn đồ OWNED và người dùng đặt ngân sách 15 triệu đồng
  When CUSTOMER yêu cầu AI đề xuất bố trí theo phong cách tối giản và lưu thành nhiều phương án
  Then AI chỉ đề xuất các sản phẩm ACTIVE có thật trên nền tảng và tổng chi phí chỉ cộng các món TO_BUY

Scenario: Cảnh báo sản phẩm hết hàng hoặc thay đổi giá và đề xuất thay thế
  Given một sản phẩm TO_BUY trong bản thiết kế hết tồn kho biến thể hoặc vừa đổi giá bán
  When CUSTOMER mở bản thiết kế 3D đó
  Then hệ thống hiển thị cảnh báo tương ứng và đề xuất sản phẩm thay thế phù hợp kích thước, ngân sách
```

### US-11: Quản lý giỏ hàng đa nhà bán hàng

- **Là:** `CUSTOMER`
- **Tôi muốn:** Thêm sản phẩm vào giỏ hàng (trực tiếp hoặc từ bản thiết kế 3D), chọn biến thể và chọn từng nhóm sản phẩm để đặt mua
- **Để:** Mua sắm linh hoạt dù có dùng hay không dùng AI/3D
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-CART-01, BR-CART-02, BR-CART-03, BR-INV-02, BR-SPATIAL-05, BR-AI-05

```gherkin
Scenario: Chuyển sản phẩm TO_BUY từ thiết kế hoặc thêm trực tiếp vào giỏ hàng
  Given bản thiết kế 3D có sản phẩm TO_BUY đang ACTIVE và dịch vụ AI hiện không khả dụng
  When CUSTOMER chuyển sản phẩm TO_BUY sang giỏ hàng hoặc thêm trực tiếp sản phẩm từ danh mục
  Then giỏ hàng thêm đúng biến thể, số lượng và vẫn cho phép mua hàng bình thường

Scenario: Chặn thêm vào giỏ hàng khi vượt quá tồn kho khả dụng
  Given biến thể sản phẩm còn availableStock là 2
  When CUSTOMER gửi yêu cầu thêm số lượng 3 vào giỏ hàng
  Then hệ thống từ chối với mã lỗi 409 và thông báo số lượng khả dụng còn lại
```

### US-12: Quản lý địa chỉ, áp dụng mã giảm giá và đặt hàng tách đơn

- **Là:** `CUSTOMER`
- **Tôi muốn:** Quản lý địa chỉ nhận hàng, áp dụng tối đa 1 mã `SHOP` mỗi shop và 1 mã `PLATFORM`, xem phí ship theo khu vực và đặt hàng tách đơn
- **Để:** Hệ thống tách đơn theo từng cửa hàng, phân bổ giảm giá xuống từng món và giữ chỗ tồn kho an toàn
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-01, BR-ORDER-02, BR-ORDER-03, BR-ORDER-07, BR-ORDER-12, BR-INV-03, BR-PROMO-03, BR-PROMO-04

```gherkin
Scenario: Quản lý địa chỉ nhận hàng và đặt hàng tách đơn kèm phân bổ giảm giá
  Given CUSTOMER tạo hoặc chọn địa chỉ nhận hàng hợp lệ và chọn các món từ 2 SELLER khác nhau
  And áp dụng 2 mã SHOP cho 2 cửa hàng khác nhau cùng 1 mã PLATFORM hợp lệ
  When CUSTOMER xác nhận đặt hàng
  Then hệ thống tính phí vận chuyển riêng cho từng đơn theo khu vực
  And tạo 2 đơn hàng độc lập lưu snapshot giá và allocatedDiscount cho từng dòng hàng, đồng thời tăng reservedStock

Scenario: Chặn áp dụng 2 mã SHOP cho cùng một cửa hàng
  Given CUSTOMER đang ở màn hình xác nhận đặt hàng
  When CUSTOMER áp dụng 2 mã giảm giá phạm vi SHOP cho cùng một cửa hàng hoặc mã không đủ điều kiện
  Then hệ thống từ chối với mã lỗi 400 và hiển thị lý do cụ thể

Scenario: Chặn tạo đơn hàng trùng lặp
  Given CUSTOMER vừa gửi một yêu cầu đặt hàng với cùng khóa chống trùng lặp
  When yêu cầu đặt hàng đó bị gửi lặp lại lần thứ hai
  Then hệ thống từ chối tạo đơn mới với mã lỗi 409

Scenario: Chặn SELLER tự thêm giỏ hoặc đặt mua sản phẩm của chính cửa hàng mình
  Given tài khoản sở hữu đồng thời vai trò CUSTOMER và SELLER đang có cửa hàng APPROVED
  When tài khoản đó thêm vào giỏ hoặc đặt mua biến thể sản phẩm thuộc chính cửa hàng của mình
  Then hệ thống từ chối với mã lỗi 403
```

### US-13: Thanh toán (`COD` và `ONLINE_SANDBOX`), xử lý callback và hoàn tiền

- **Là:** `CUSTOMER`
- **Tôi muốn:** Thanh toán bằng `COD` theo từng đơn con hoặc 1 giao dịch `ONLINE_SANDBOX` chung cho lượt checkout và được hoàn tiền đúng phần thực trả
- **Để:** Hoàn tất thanh toán chính xác, không ghi nhận trùng lặp và hoàn đúng số tiền từng món khi trả hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-INV-04

```gherkin
Scenario: Thanh toán ONLINE_SANDBOX thành công và chống callback trùng lặp
  Given lượt checkout gồm 2 đơn con dùng chung một giao dịch ONLINE_SANDBOX ở trạng thái PENDING
  When cổng Sandbox gửi callback thành công hai lần cho cùng mã giao dịch
  Then hệ thống chỉ ghi nhận một lần vào lịch sử và chuyển PaymentStatus sang PAID
  And cho phép các đơn con hiển thị để từng SELLER xác nhận

Scenario: Hoàn tiền một phần khi trả một món hàng đã thanh toán
  Given giao dịch ONLINE_SANDBOX đã PAID và có một món hàng được chấp thuận trả với allocatedDiscount đã lưu
  When hệ thống thực hiện hoàn tiền cho món hàng đó
  Then số tiền hoàn bằng giá trị thực trả (subtotal - allocatedDiscount) và PaymentStatus chuyển sang PARTIALLY_REFUNDED

Scenario: Hủy đơn và giải phóng tồn kho giữ chỗ khi giao dịch ONLINE_SANDBOX hết hạn
  Given đơn hàng đang giữ reservedStock và giao dịch ONLINE_SANDBOX ở trạng thái PENDING
  When giao dịch quá thời hạn và chuyển sang EXPIRED
  Then hệ thống chuyển đơn hàng sang CANCELLED và giảm reservedStock tương ứng

Scenario: Thanh toán COD cập nhật độc lập cho từng đơn con khi giao hàng
  Given lượt checkout gồm 2 đơn con dùng COD với hai giao dịch thanh toán riêng biệt ở trạng thái PENDING
  When đơn con thứ nhất chuyển sang DELIVERED và đơn con thứ hai đang SHIPPING
  Then giao dịch thanh toán của đơn con thứ nhất chuyển sang PAID trong khi đơn con thứ hai vẫn giữ PENDING

Scenario: Hoàn tiền Stripe thất bại giữ trạng thái FAILED để thử lại mà chưa đóng trả hàng
  Given yêu cầu trả hàng đã xác nhận nhận hàng hoàn về kho và hệ thống tạo RefundRecord ở trạng thái PENDING
  When Stripe trả về lỗi hoặc hết giờ khi gọi API hoàn tiền
  Then RefundRecord chuyển sang FAILED để ADMIN thử lại và ReturnRequest chưa chuyển sang COMPLETED

Scenario: Hoàn tiền đơn COD đã thanh toán bằng chuyển khoản thủ công kèm minh chứng
  Given đơn hàng COD đã ở trạng thái PaymentStatus PAID và có RefundRecord phương thức MANUAL_BANK_TRANSFER
  When SELLER tải ảnh minh chứng chuyển khoản riêng tư và xác nhận hoàn tiền thành công
  Then RefundRecord chuyển sang SUCCEEDED, PaymentStatus cập nhật hoàn tiền tương ứng và ReturnRequest chuyển sang COMPLETED

Scenario: Tự động hoàn tiền khi webhook Stripe báo PAID sau lúc giao dịch đã EXPIRED
  Given giao dịch ONLINE_SANDBOX đã chuyển sang EXPIRED và tồn kho giữ chỗ đã được giải phóng
  When webhook Stripe báo PAID đến muộn cho giao dịch đó
  Then hệ thống giữ nguyên trạng thái đơn đã hủy, tự động gọi Stripe Refund toàn phần và thông báo cho CUSTOMER cùng cảnh báo ADMIN
```

### US-14: Theo dõi, hủy đơn, xác nhận nhận hàng và gửi yêu cầu trả hàng

- **Là:** `CUSTOMER`
- **Tôi muốn:** Theo dõi trạng thái từng đơn hàng, hủy đơn trước khi giao, xác nhận đã nhận hàng và gửi yêu cầu trả hàng từng món
- **Để:** Chủ động kiểm soát đơn hàng và quyền lợi sau khi nhận hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-04, BR-ORDER-06, BR-ORDER-10, BR-INV-04, BR-PROMO-05

```gherkin
Scenario: Hủy đơn trước khi bàn giao vận chuyển và giải phóng tồn kho giữ chỗ
  Given đơn hàng của CUSTOMER đang ở trạng thái PENDING_CONFIRMATION, CONFIRMED hoặc PREPARING
  When CUSTOMER gửi yêu cầu hủy đơn
  Then trạng thái đơn chuyển sang CANCELLED và giảm reservedStock đã giữ

Scenario: Xác nhận nhận hàng để hoàn thành đơn
  Given đơn hàng của CUSTOMER đang ở trạng thái DELIVERED và không có ReturnRequest đang mở
  When CUSTOMER bấm xác nhận đã nhận hàng
  Then trạng thái đơn hàng chuyển sang COMPLETED

Scenario: Gửi yêu cầu trả hàng từng món khi đơn ở trạng thái DELIVERED
  Given đơn hàng của CUSTOMER đang ở trạng thái DELIVERED
  When CUSTOMER chọn một món hàng trong đơn để gửi yêu cầu trả hàng và hoàn tiền
  Then hệ thống tạo ReturnRequest ở trạng thái PENDING và tạm dừng bộ đếm tự động chuyển COMPLETED

Scenario: Chặn hủy đơn khi đã bàn giao vận chuyển
  Given đơn hàng đang ở trạng thái SHIPPING trở đi
  When CUSTOMER gửi yêu cầu hủy đơn trực tiếp
  Then hệ thống từ chối với mã lỗi 409

Scenario: Hoàn lại lượt dùng mã giảm giá khi hủy toàn bộ đơn trước SHIPPING và không hoàn khi trả một phần
  Given khách hàng có một đơn hàng áp dụng mã giảm giá trước trạng thái SHIPPING và một đơn DELIVERED gửi yêu cầu trả một món
  When khách hàng hủy đơn trước SHIPPING và hoàn tất trả một phần cho đơn còn lại
  Then lượt dùng mã giảm giá của đơn hủy được hoàn lại vào Promotion.usedCount còn đơn trả một phần không hoàn lượt dùng
```

### US-15: Xử lý đơn hàng, cập nhật vận chuyển thủ công và trả hàng hoàn kho (`SELLER`)

- **Là:** `SELLER`
- **Tôi muốn:** Tiếp nhận đơn đã `PAID` (với đơn online), từ chối/hủy đơn có lý do, cập nhật vận chuyển thủ công và chỉ nhập lại kho khi hàng thực tế hoàn về
- **Để:** Vận hành đơn hàng cửa hàng mình minh bạch và đảm bảo đúng số liệu tồn kho thật
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-05, BR-ORDER-06, BR-ORDER-08, BR-ORDER-09, BR-ORDER-11, BR-ORDER-12, BR-INV-05

```gherkin
Scenario: Ẩn đơn ONLINE_SANDBOX chưa thanh toán khỏi danh sách xử lý của SELLER
  Given cửa hàng của SELLER có một đơn ONLINE_SANDBOX ở trạng thái PaymentStatus PENDING và một đơn đã PAID
  When SELLER mở danh sách đơn hàng của cửa hàng mình
  Then hệ thống chỉ hiển thị đơn đã PAID và ẩn đơn chưa thanh toán

Scenario: SELLER từ chối đơn ở PENDING_CONFIRMATION kèm lý do
  Given đơn hàng của cửa hàng đang ở trạng thái PENDING_CONFIRMATION
  When SELLER gửi yêu cầu từ chối đơn kèm lý do hợp lệ
  Then đơn chuyển sang CANCELLED, giảm reservedStock và kích hoạt hoàn tiền nếu đã PAID

Scenario: Cộng lại totalStock khi hàng trả lại hoặc giao thất bại hoàn thực tế về kho
  Given có món hàng trả lại đạt trạng thái ITEM_RETURNED hoặc đơn giao thất bại hoàn về kho (RETURNED_TO_SELLER)
  When SELLER xác nhận hàng đã thực tế hoàn về kho
  Then hệ thống cộng lại totalStock cho biến thể tương ứng và kích hoạt hoàn tiền nếu đã PAID

Scenario: Chặn SELLER thao tác đơn hàng của cửa hàng khác
  Given SELLER A đã đăng nhập hợp lệ
  When SELLER A gửi yêu cầu xem hoặc cập nhật trạng thái đơn hàng thuộc cửa hàng của SELLER B
  Then hệ thống từ chối với mã lỗi 403

Scenario: Tự động hủy đơn khi SELLER quá hạn xác nhận 48h và mở quyền tranh chấp khi ReturnRequest quá hạn 3 ngày
  Given có đơn PENDING_CONFIRMATION quá 48h chưa xác nhận và một ReturnRequest PENDING quá 3 ngày chưa phản hồi
  When tác vụ định kỳ xử lý quá hạn SLA chạy thành công
  Then đơn quá hạn tự động chuyển CANCELLED kèm nhả reservedStock, còn CUSTOMER của ReturnRequest quá hạn được phép mở Dispute OPEN
```

### US-16: Tạo và quản lý mã giảm giá, chương trình khuyến mãi

- **Là:** `SELLER`, `ADMIN`
- **Tôi muốn:** Tạo mã giảm giá cấp cửa hàng (`SELLER`) và chương trình giảm giá toàn nền tảng (`ADMIN`)
- **Để:** Thu hút khách hàng mua sắm với điều kiện áp dụng rõ ràng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-PROMO-01, BR-PROMO-02, BR-PROMO-03

```gherkin
Scenario: SELLER tạo mã SHOP và ADMIN tạo mã PLATFORM hợp lệ
  Given SELLER có cửa hàng APPROVED và ADMIN đã đăng nhập
  When SELLER tạo mã giảm giá SHOP và ADMIN tạo mã giảm giá PLATFORM kèm thời hạn, đơn tối thiểu và giới hạn lượt dùng
  Then các mã giảm giá được lưu đúng phạm vi PromotionScope với mã phản hồi 201

Scenario: Chặn SELLER tạo mã giảm giá phạm vi PLATFORM hoặc cho cửa hàng khác
  Given SELLER đang đăng nhập hợp lệ
  When SELLER gửi yêu cầu tạo mã giảm giá có phạm vi PLATFORM hoặc gắn cho cửa hàng khác
  Then hệ thống từ chối với mã lỗi 403
```

### US-17: Đánh giá sản phẩm, phản hồi, báo cáo và kiểm duyệt vi phạm

- **Là:** `CUSTOMER`, `SELLER`, `ADMIN`
- **Tôi muốn:** Đánh giá 1–5 sao kèm ảnh (`CUSTOMER`), phản hồi đánh giá (`SELLER`), báo cáo vi phạm (người dùng đăng nhập) và kiểm duyệt (`ADMIN`)
- **Để:** Xây dựng hệ thống đánh giá chân thực và an toàn cho cộng đồng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-REVIEW-01, BR-REVIEW-02, BR-REVIEW-03, BR-REVIEW-04

```gherkin
Scenario: CUSTOMER đã hoàn thành đơn đánh giá sản phẩm và SELLER phản hồi
  Given CUSTOMER có đơn hàng ở trạng thái COMPLETED chứa sản phẩm A
  When CUSTOMER tạo đánh giá 5 sao kèm ảnh và SELLER gửi phản hồi cho đánh giá đó
  Then đánh giá hiển thị VISIBLE kèm phản hồi của SELLER

Scenario: Người dùng đăng nhập báo cáo vi phạm và ADMIN kiểm duyệt ẩn đánh giá
  Given một đánh giá đang hiển thị VISIBLE bị SELLER hoặc CUSTOMER khác báo cáo vi phạm
  When ADMIN kiểm duyệt chuyển trạng thái đánh giá sang HIDDEN
  Then đánh giá bị ẩn khỏi trang chi tiết sản phẩm

Scenario: Chặn CUSTOMER đánh giá khi chưa hoàn thành mua và chặn SELLER sửa đánh giá của khách
  Given CUSTOMER chưa có đơn COMPLETED cho sản phẩm B hoặc SELLER cố gửi yêu cầu sửa nội dung đánh giá của khách
  When người dùng gửi yêu cầu tương ứng
  Then hệ thống từ chối CUSTOMER với mã lỗi 403 và từ chối SELLER với mã lỗi 403
```

### US-18: Mở và giải quyết tranh chấp giữa khách hàng và nhà bán hàng

- **Là:** `CUSTOMER`, `SELLER`, `ADMIN`
- **Tôi muốn:** Mở khiếu nại tranh chấp khi yêu cầu trả hàng bị từ chối (`CUSTOMER`), cung cấp phản hồi (`SELLER`) và ra quyết định cuối (`ADMIN`)
- **Để:** Có cơ chế trung gian công bằng bảo vệ quyền lợi các bên
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AUTH-02, BR-ORDER-10

```gherkin
Scenario: CUSTOMER mở tranh chấp sau khi yêu cầu trả hàng bị từ chối và ADMIN ra quyết định RESOLVED
  Given yêu cầu trả hàng của CUSTOMER bị SELLER từ chối (REJECTED) trong thời hạn kháng nghị K ngày
  When CUSTOMER mở khiếu nại tranh chấp (OPEN) và ADMIN xử lý sang RESOLVED với quyết định chấp thuận hoàn tiền
  Then hệ thống phát thông báo DISPUTE_OPENED khi mở tranh chấp, kích hoạt hoàn tiền theo quyết định và đóng hồ sơ sang CLOSED

Scenario: Chặn người không liên quan truy cập hoặc đóng hồ sơ tranh chấp
  Given người dùng không phải bên trong giao dịch hoặc không có vai trò ADMIN
  When người dùng gửi yêu cầu xem chi tiết hoặc chuyển trạng thái tranh chấp sang RESOLVED
  Then hệ thống từ chối với mã lỗi 403
```

### US-19: Xem báo cáo và thống kê kinh doanh

- **Là:** `SELLER`, `ADMIN`
- **Tôi muốn:** Xem doanh thu, đơn hàng, sản phẩm bán chạy, tồn kho của cửa hàng (`SELLER`) và thống kê toàn nền tảng (`ADMIN`)
- **Để:** Theo dõi hiệu quả vận hành và phát hiện kịp thời bất thường
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-REPORT-01, BR-REPORT-02

```gherkin
Scenario: SELLER xem thống kê cửa hàng mình và ADMIN xem thống kê toàn nền tảng
  Given hệ thống đã ghi nhận đơn hàng, sản phẩm và báo cáo vi phạm
  When SELLER mở báo cáo doanh thu/tồn kho cửa hàng mình và ADMIN mở báo cáo tổng quan nền tảng
  Then SELLER nhận đúng số liệu thuộc cửa hàng mình và ADMIN nhận số liệu tổng hợp toàn hệ thống

Scenario: Chặn SELLER xem báo cáo toàn nền tảng hoặc báo cáo của cửa hàng khác
  Given SELLER đang đăng nhập hợp lệ
  When SELLER gửi yêu cầu xem thống kê toàn nền tảng hoặc của cửa hàng khác
  Then hệ thống từ chối với mã lỗi 403
```

### US-20: Tạo không gian 3D thủ công bằng Manual Room Builder

- **Là:** `CUSTOMER`
- **Tôi muốn:** Nhập kích thước và bố trí cấu trúc căn phòng thủ công
- **Để:** Chủ động tạo phòng 3D nhanh chóng ngay cả khi không quét ảnh hoặc khi AI không khả dụng
- **Ưu tiên:** P1
- **Quy tắc liên quan:** BR-ROOM-01, BR-AI-05

```gherkin
Scenario: Tạo phòng thành công bằng Manual Room Builder khi AI không khả dụng
  Given dịch vụ AI tái dựng không gian hiện không khả dụng
  When CUSTOMER chọn phương thức MANUAL_BUILDER và nhập kích thước chiều dài, chiều rộng, chiều cao hợp lệ
  Then hệ thống lưu không gian sống ở trạng thái CONFIRMED với mã phản hồi 201

Scenario: Chặn tạo phòng thủ công khi kích thước nhập không hợp lệ
  Given CUSTOMER đang tạo phòng bằng phương thức MANUAL_BUILDER
  When CUSTOMER nhập kích thước bằng 0 hoặc số âm
  Then hệ thống từ chối tạo phòng với mã lỗi 400
```

### US-21: Xem và đánh dấu đã đọc thông báo

- **Là:** `CUSTOMER`, `SELLER`, `ADMIN`
- **Tôi muốn:** Xem danh sách thông báo của mình và đánh dấu đã đọc
- **Để:** Không bỏ sót biến động về đơn hàng, thanh toán, kiểm duyệt hoặc tiến trình tái dựng phòng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-NOTIF-01, BR-NOTIF-02

```gherkin
Scenario: Người dùng xem danh sách và đánh dấu đã đọc thông báo của chính mình
  Given người dùng đã đăng nhập có các thông báo chưa đọc thuộc tài khoản mình
  When người dùng mở danh sách thông báo và đánh dấu một thông báo là đã đọc
  Then hệ thống trả về danh sách thông báo và cập nhật trạng thái đã đọc với mã phản hồi 200

Scenario: Phân biệt sự kiện tạo thông báo trên chuông và thao tác không tạo bản ghi chuông
  Given hồ sơ đăng ký mở cửa hàng của SELLER đang ở trạng thái PENDING_APPROVAL
  When ADMIN từ chối hồ sơ cửa hàng thành REJECTED, đồng thời CUSTOMER thêm sản phẩm vào giỏ hàng và một căn phòng hoàn tất tái dựng 3D
  Then hệ thống tạo thông báo trên chuông loại SHOP_APPROVAL_UPDATED trong CSDL cho SELLER
  And không tạo bản ghi thông báo trên chuông cho thao tác thêm vào giỏ hàng hay tiến trình tái dựng phòng 3D

Scenario: Chặn người dùng đọc hoặc đánh dấu thông báo của người khác
  Given người dùng A đã đăng nhập hợp lệ
  When người dùng A gửi yêu cầu xem hoặc đánh dấu đã đọc thông báo thuộc tài khoản B
  Then hệ thống từ chối với mã lỗi 403
```
