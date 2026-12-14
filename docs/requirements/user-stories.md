---
status: draft
updated: 2026-12-14
---

# User stories và tiêu chí chấp nhận

Yêu cầu nhìn từ phía người dùng. Mỗi story viết theo chuẩn INVEST (độc lập, nhỏ gọn, kiểm thử được). Tiêu chí chấp nhận viết bằng Gherkin để kiểm thử tự động và nghiệm thu; mỗi `Scenario` kiểm tra một hành vi cụ thể.

## Danh sách story

### US-01: Tạo không gian 3D bằng Guided Room Scan

- **Là:** `CUSTOMER`
- **Tôi muốn:** Quét căn phòng bằng camera theo hướng dẫn mà không cần tải lên file video
- **Để:** Hệ thống chỉ thu thập khung hình cần thiết và hỗ trợ tái dựng mô hình 3D
- **Ưu tiên:** P0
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
  And hệ thống tạo thông báo ROOM_SCAN_INCOMPLETE hướng dẫn quét bổ sung
```

### US-02: Tạo không gian 3D bằng Image Upload hoặc Manual Room Builder

- **Là:** `CUSTOMER`
- **Tôi muốn:** Tải lên nhiều ảnh chụp căn phòng hoặc nhập kích thước phòng thủ công
- **Để:** Vẫn tạo được không gian sống 3D khi không dùng camera quét trực tiếp
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ROOM-01, BR-AI-05, BR-DATA-01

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

Scenario: Tạo không gian bằng Manual Room Builder khi AI không khả dụng
  Given dịch vụ AI tái dựng không gian hiện không khả dụng
  When khách hàng chọn MANUAL_BUILDER và nhập kích thước cùng bố trí phòng thủ công
  Then hệ thống lưu không gian 3D ở trạng thái CONFIRMED với mã phản hồi 201
```

### US-03: Theo dõi trạng thái xử lý, xác nhận kích thước và lưu không gian 3D

- **Là:** `CUSTOMER`
- **Tôi muốn:** Theo dõi trạng thái tái dựng 3D, xác nhận kích thước thực tế và lưu lại không gian
- **Để:** Có mô hình căn phòng chính xác phục vụ thiết kế nội thất
- **Ưu tiên:** P0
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

Scenario: Thử lại hoặc chuyển sang thủ công khi tái dựng thất bại
  Given không gian sống ở trạng thái FAILED sau khi xử lý lỗi
  When khách hàng chọn thử lại tái dựng hoặc chuyển sang phương thức MANUAL_BUILDER
  Then hệ thống chuyển trạng thái sang PROCESSING hoặc quay về DRAFT theo lựa chọn
```

### US-04: Đặt thử nội thất và kiểm tra tương thích vật lý

- **Là:** `CUSTOMER`
- **Tôi muốn:** Đặt thử sản phẩm nội thất thật hoặc khối đồ đã sở hữu vào phòng 3D và kiểm tra kích thước, va chạm
- **Để:** Phát hiện kịp thời món đồ quá khổ hoặc vướng vật cản trước khi mua
- **Ưu tiên:** P0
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
- **Ưu tiên:** P0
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

Scenario: Chặn tài khoản bị khóa đăng nhập vào hệ thống
  Given một tài khoản đã bị ADMIN chuyển UserStatus sang LOCKED
  When chủ tài khoản đó gửi yêu cầu đăng nhập hoặc gọi API cần xác thực
  Then hệ thống từ chối truy cập với mã lỗi 403
```

### US-07: Đăng ký mở cửa hàng, duyệt cửa hàng và giữ song song vai trò

- **Là:** `CUSTOMER`, `ADMIN`
- **Tôi muốn:** Đăng ký mở cửa hàng từ tài khoản khách hàng (`CUSTOMER`) và duyệt/tạm khóa cửa hàng (`ADMIN`)
- **Để:** Người dùng vừa mua sắm vừa bán hàng trên cùng tài khoản sau khi được xác minh hợp lệ
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AUTH-01, BR-CATALOG-05

```gherkin
Scenario: Nâng cấp CUSTOMER kiêm SELLER sau khi ADMIN duyệt cửa hàng
  Given tài khoản CUSTOMER gửi hồ sơ mở cửa hàng kèm thông tin xác minh (PENDING_APPROVAL)
  When ADMIN duyệt hồ sơ cửa hàng sang APPROVED
  Then tài khoản sở hữu đồng thời vai trò CUSTOMER và SELLER
  And cửa hàng được phép đăng bán sản phẩm và nhận thông báo SHOP_APPROVAL_UPDATED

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
Scenario: SELLER tạo sản phẩm kèm biến thể, mô hình 3D dùng chung và chờ ADMIN kiểm duyệt
  Given SELLER có cửa hàng ở trạng thái APPROVED
  When SELLER tạo sản phẩm mới kèm các biến thể màu sắc/chất liệu dùng chung mô hình 3D khớp kích thước thực
  Then sản phẩm được tạo ở trạng thái PENDING_REVIEW và gửi thông báo PRODUCT_PENDING_REVIEW tới ADMIN
  And sau khi ADMIN duyệt sang ACTIVE, sản phẩm hiển thị bán công khai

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
- **Tôi muốn:** Tìm kiếm, lọc, so sánh sản phẩm, xem mô hình 3D, trải nghiệm không gian 3D mẫu và lưu sản phẩm yêu thích (`CUSTOMER`)
- **Để:** Dễ dàng lựa chọn sản phẩm phù hợp trước khi đưa vào thiết kế hoặc mua hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-CATALOG-03, BR-CATALOG-04, BR-AI-01

```gherkin
Scenario: Tìm kiếm, so sánh sản phẩm và trải nghiệm không gian 3D mẫu
  Given hệ thống có các sản phẩm ACTIVE và không gian 3D mẫu công khai
  When GUEST tìm kiếm, lọc, so sánh thông số sản phẩm hoặc mở không gian 3D mẫu
  Then hệ thống hiển thị danh sách phân trang, chi tiết biến thể, mô hình 3D và đánh giá VISIBLE

Scenario: Chặn GUEST thêm sản phẩm vào danh sách yêu thích
  Given người dùng ở vai trò GUEST chưa đăng nhập
  When người dùng gửi yêu cầu thêm sản phẩm vào danh sách yêu thích
  Then hệ thống từ chối với mã lỗi 401
```

### US-10: Spatial Commerce, so sánh phương án thiết kế và AI đề xuất sản phẩm thật

- **Là:** `CUSTOMER`
- **Tôi muốn:** Lưu nhiều phương án thiết kế, phân biệt đồ `OWNED`/`TO_BUY`, nhận cảnh báo đổi giá/hết hàng và nhờ AI đề xuất bố trí theo ngân sách
- **Để:** Dự toán chính xác chi phí mua sắm và chọn phương án bố trí tối ưu
- **Ưu tiên:** P0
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
Scenario: Chuyển một phần hoặc toàn bộ sản phẩm TO_BUY từ thiết kế vào giỏ hàng
  Given bản thiết kế 3D có các sản phẩm TO_BUY đang ACTIVE và còn tồn kho
  When CUSTOMER chọn chuyển các sản phẩm TO_BUY sang giỏ hàng và chọn mua trực tiếp
  Then giỏ hàng thêm đúng biến thể, số lượng và vẫn cho phép mua hàng bình thường khi AI không khả dụng

Scenario: Chặn thêm hoặc đặt mua khi vượt quá tồn kho khả dụng
  Given biến thể sản phẩm còn tồn kho khả dụng là 2
  When CUSTOMER yêu cầu thêm số lượng 3 vào giỏ hàng hoặc giá sản phẩm vừa thay đổi trước lúc đặt
  Then hệ thống từ chối với mã lỗi 409 và thông báo tồn kho hoặc giá mới nhất
```

### US-12: Quản lý địa chỉ, áp dụng mã giảm giá và đặt hàng tách đơn

- **Là:** `CUSTOMER`
- **Tôi muốn:** Chọn địa chỉ nhận hàng, áp dụng tối đa 1 mã `SHOP` và 1 mã `PLATFORM`, xem phí ship theo khu vực và đặt hàng
- **Để:** Hệ thống tự tách đơn theo từng cửa hàng, lưu snapshot giá và giữ tồn kho an toàn
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-01, BR-ORDER-02, BR-ORDER-03, BR-ORDER-07, BR-INV-03, BR-PROMO-03, BR-PROMO-04

```gherkin
Scenario: Đặt hàng tách đơn theo SELLER kèm phân bổ mã PLATFORM và phí ship theo khu vực
  Given CUSTOMER chọn địa chỉ nhận hàng hợp lệ và các món từ 2 SELLER khác nhau
  And áp dụng 1 mã SHOP hợp lệ cùng 1 mã PLATFORM hợp lệ
  When CUSTOMER xác nhận đặt hàng
  Then hệ thống tính phí vận chuyển riêng cho từng đơn theo khu vực và phân bổ mức giảm mã PLATFORM theo tỷ lệ giá trị đơn con
  And tạo 2 đơn hàng độc lập lưu snapshot thông tin, giữ tồn kho ngay lập tức

Scenario: Chặn áp dụng quá 1 mã giảm giá cùng phạm vi hoặc tạo đơn trùng lặp
  Given CUSTOMER đang ở màn hình đặt hàng
  When CUSTOMER áp dụng 2 mã phạm vi SHOP hoặc gửi lặp cùng một yêu cầu đặt hàng
  Then hệ thống từ chối mã lỗi 400 cho mã không hợp lệ và 409 cho yêu cầu trùng lặp
```

### US-13: Thanh toán (`COD` và `ONLINE_SANDBOX`), xử lý callback và hoàn tiền

- **Là:** `CUSTOMER`
- **Tôi muốn:** Thanh toán đơn hàng bằng `COD` hoặc một giao dịch `ONLINE_SANDBOX` chung cho lượt checkout và được hoàn tiền khi hủy/trả hợp lệ
- **Để:** Hoàn tất thanh toán chính xác và không bị ghi nhận trùng lặp giao dịch
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-INV-04

```gherkin
Scenario: Thanh toán ONLINE_SANDBOX thành công và chống callback trùng lặp
  Given lượt checkout gồm 2 đơn con sử dụng một giao dịch ONLINE_SANDBOX ở trạng thái PENDING
  When cổng Sandbox gửi callback thành công hai lần cho cùng mã giao dịch
  Then hệ thống chỉ ghi nhận một lần vào lịch sử và chuyển PaymentStatus sang PAID
  And cho phép các đơn con hiển thị để từng SELLER xác nhận

Scenario: Hoàn tiền một phần khi hủy một đơn con đã thanh toán và giải phóng kho khi hết hạn
  Given giao dịch ONLINE_SANDBOX đã PAID cho 2 đơn con hoặc đang PENDING quá thời hạn
  When một đơn con bị hủy trước giao hàng thì hoàn tiền phần đơn con đó (PARTIALLY_REFUNDED)
  And nếu giao dịch hết hạn (EXPIRED) thì hủy đơn và giải phóng toàn bộ tồn kho đã giữ
```

### US-14: Theo dõi, hủy đơn, xác nhận nhận hàng và gửi yêu cầu đổi trả

- **Là:** `CUSTOMER`
- **Tôi muốn:** Theo dõi trạng thái từng đơn hàng, hủy đơn trước khi giao, xác nhận đã nhận hàng và gửi yêu cầu đổi trả từng món
- **Để:** Chủ động kiểm soát đơn hàng và quyền lợi sau khi nhận hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-04, BR-ORDER-06, BR-ORDER-10, BR-INV-04

```gherkin
Scenario: Hủy đơn trước khi bàn giao vận chuyển và giải phóng tồn kho
  Given đơn hàng của CUSTOMER đang ở trạng thái PENDING_CONFIRMATION, CONFIRMED hoặc PREPARING
  When CUSTOMER gửi yêu cầu hủy đơn
  Then trạng thái đơn chuyển sang CANCELLED và giải phóng tồn kho đã giữ

Scenario: Xác nhận nhận hàng hoặc gửi yêu cầu đổi trả từng món khi đơn DELIVERED
  Given đơn hàng của CUSTOMER đang ở trạng thái DELIVERED
  When CUSTOMER bấm xác nhận nhận hàng thì đơn chuyển sang COMPLETED
  And nếu CUSTOMER chọn một món trong đơn để gửi đổi trả thì tạo ReturnRequest ở trạng thái PENDING

Scenario: Chặn hủy đơn khi đã bàn giao vận chuyển
  Given đơn hàng đang ở trạng thái SHIPPING trở đi
  When CUSTOMER gửi yêu cầu hủy đơn trực tiếp
  Then hệ thống từ chối với mã lỗi 409
```

### US-15: Xử lý đơn hàng, cập nhật vận chuyển thủ công và xử lý đổi trả (`SELLER`)

- **Là:** `SELLER`
- **Tôi muốn:** Tiếp nhận/từ chối/hủy đơn (sau khi đơn online đã `PAID`), cập nhật vận chuyển thủ công và xử lý đổi trả/nhập lại kho khi hàng hoàn về
- **Để:** Vận hành đơn hàng thuộc cửa hàng mình minh bạch và chính xác tồn kho
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-05, BR-ORDER-06, BR-ORDER-08, BR-ORDER-09, BR-INV-05

```gherkin
Scenario: SELLER chỉ thấy đơn online đã PAID và từ chối hoặc xác nhận theo quy trình
  Given đơn ONLINE_SANDBOX vừa tạo nhưng chưa PAID và một đơn khác đã PAID
  When SELLER mở danh sách đơn hàng của cửa hàng mình
  Then hệ thống chỉ hiển thị đơn đã PAID để SELLER xác nhận, chuẩn bị hàng hoặc cập nhật SHIPPING thủ công
  And khi SELLER từ chối đơn ở PENDING_CONFIRMATION (kèm lý do), đơn chuyển CANCELLED và giải phóng kho

Scenario: Chỉ nhập lại tồn kho khi hàng hoàn trả thực tế về kho
  Given có yêu cầu đổi trả ở trạng thái APPROVED cho một món hàng đã giao
  When SELLER xác nhận hàng hoàn thực tế về kho (ITEM_RETURNED) và hoàn tất (COMPLETED)
  Then hệ thống mới cộng lại tồn kho cho biến thể đó và cập nhật hoàn tiền trong PaymentStatus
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
  Then các mã giảm giá được lưu đúng phạm vi PromotionScope và sẵn sàng kiểm tra khi đặt hàng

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
  Then hệ thống từ chối CUSTOMER với mã lỗi 403 hoặc 400 và từ chối SELLER với mã lỗi 403
```

### US-18: Mở và giải quyết tranh chấp giữa khách hàng và nhà bán hàng

- **Là:** `CUSTOMER`, `SELLER`, `ADMIN`
- **Tôi muốn:** Mở khiếu nại tranh chấp khi đổi trả bị từ chối (`CUSTOMER`), cung cấp phản hồi (`SELLER`) và xem xét xử lý tranh chấp (`ADMIN`)
- **Để:** Có cơ chế trung gian công bằng bảo vệ quyền lợi các bên
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AUTH-02

```gherkin
Scenario: CUSTOMER mở tranh chấp sau khi yêu cầu đổi trả bị từ chối và ADMIN giải quyết
  Given yêu cầu đổi trả của CUSTOMER bị SELLER từ chối (REJECTED)
  When CUSTOMER mở khiếu nại tranh chấp (OPEN) và ADMIN tiếp nhận xử lý từ UNDER_REVIEW sang RESOLVED rồi CLOSED
  Then trạng thái tranh chấp cập nhật đúng luồng và gửi thông báo DISPUTE_UPDATED tới CUSTOMER và SELLER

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
