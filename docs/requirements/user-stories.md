---
status: draft
updated: 2026-12-14
---

# User stories và tiêu chí chấp nhận

Yêu cầu nhìn từ phía người dùng. Mỗi story viết theo chuẩn INVEST. Tiêu chí chấp nhận viết bằng Gherkin để kiểm thử tự động và nghiệm thu.

## Danh sách story

### US-01: Tạo không gian 3D bằng Guided Room Scan

- **Là:** `CUSTOMER`
- **Tôi muốn:** Quét căn phòng bằng camera theo hướng dẫn của hệ thống mà không cần tải lên file video
- **Để:** Hệ thống chỉ thu thập những khung hình cần thiết và hỗ trợ tái dựng mô hình không gian 3D
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ROOM-01, BR-ROOM-02, BR-ROOM-03, BR-ROOM-04, BR-ROOM-05, BR-DATA-01

```gherkin
Scenario: Quét phòng thành công bằng Guided Room Scan không dùng video
  Given khách hàng đã đăng nhập và tạo một không gian sống mới với phương thức GUIDED_SCAN
  And khách hàng cấp quyền truy cập camera
  When khách hàng di chuyển camera theo hướng dẫn để thu thập các góc phòng đủ chất lượng và độ bao phủ
  Then hệ thống tự động lọc bỏ các khung hình mờ, thiếu sáng, trùng lặp hoặc không đủ thông tin
  And hệ thống chỉ nén và gửi các khung hình đã chọn lên hệ thống mà không tải lên file video
  And trạng thái không gian chuyển sang PROCESSING để tái dựng 3D

Scenario: Khách hàng không cấp quyền camera khi dùng Guided Room Scan
  Given khách hàng chọn tạo không gian sống bằng phương thức GUIDED_SCAN
  When khách hàng từ chối cấp quyền truy cập camera
  Then hệ thống thông báo không thể truy cập camera
  And hệ thống cho phép khách hàng chuyển sang phương thức IMAGE_UPLOAD hoặc MANUAL_BUILDER

Scenario: Khung hình chưa đủ chất lượng hoặc chưa đủ góc nhìn
  Given khách hàng đang thực hiện GUIDED_SCAN ở trạng thái CAPTURING
  When hệ thống phát hiện thiếu góc nhìn hoặc ảnh thu thập chưa đạt chất lượng
  Then trạng thái không gian chuyển sang NEEDS_MORE_INPUT
  And hệ thống hướng dẫn khách hàng quét bổ sung khu vực còn thiếu trước khi tái dựng
```

### US-02: Tạo không gian 3D bằng Image Upload hoặc Manual Room Builder

- **Là:** `CUSTOMER`
- **Tôi muốn:** Tải lên nhiều ảnh chụp căn phòng hoặc nhập kích thước thủ công
- **Để:** Vẫn tạo được không gian sống 3D khi không dùng camera quét trực tiếp
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ROOM-01, BR-ROOM-02, BR-ROOM-05, BR-AI-05, BR-DATA-01

```gherkin
Scenario: Tạo không gian thành công bằng Image Upload
  Given khách hàng đã tạo một không gian sống mới với phương thức IMAGE_UPLOAD
  When khách hàng tải lên tập hợp hình ảnh căn phòng chụp từ nhiều góc độ đạt chất lượng
  Then hệ thống lưu tạm hình ảnh và chuyển không gian sang trạng thái PROCESSING để tái dựng 3D

Scenario: Từ chối tải lên file video thay cho hình ảnh
  Given khách hàng đang ở bước tải dữ liệu cho phương thức IMAGE_UPLOAD
  When khách hàng chọn tải lên một file video căn phòng
  Then hệ thống từ chối tiếp nhận file video
  And không có file video nào được tải lên hoặc lưu trữ trên hệ thống

Scenario: Tạo không gian bằng Manual Room Builder khi AI không khả dụng
  Given dịch vụ AI tái dựng không gian hiện không khả dụng
  When khách hàng chọn phương thức MANUAL_BUILDER và nhập kích thước cùng bố trí phòng thủ công
  Then hệ thống tạo và lưu không gian 3D ở trạng thái CONFIRMED mà không bị gián đoạn
```

### US-03: Theo dõi trạng thái xử lý, xác nhận kích thước và lưu không gian 3D

- **Là:** `CUSTOMER`
- **Tôi muốn:** Theo dõi trạng thái xử lý tái dựng 3D, xác nhận hoặc điều chỉnh kích thước và lưu lại không gian
- **Để:** Có mô hình căn phòng đúng thực tế phục vụ thiết kế nội thất
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ROOM-05, BR-AI-02, BR-AI-03, BR-DATA-02, BR-DATA-03

```gherkin
Scenario: Tái dựng thành công và khách hàng xác nhận kích thước
  Given không gian sống của khách hàng đã tái dựng xong và đang ở trạng thái PENDING_CONFIRMATION
  When khách hàng xem mô hình 3D, điều chỉnh hoặc xác nhận kích thước, cấu trúc và lưu lại
  Then trạng thái không gian chuyển sang CONFIRMED
  And hệ thống lưu lâu dài mô hình 3D cùng cấu trúc căn phòng
  And các hình ảnh đầu vào tạm thời được xóa khi không còn cần cho xử lý

Scenario: Không xác định được kích thước thực tế từ ảnh
  Given không gian ở trạng thái PENDING_CONFIRMATION nhưng AI không xác định được kích thước thực tế
  When khách hàng mở màn hình xác nhận không gian
  Then hệ thống yêu cầu khách hàng nhập kích thước tham chiếu trước khi chuyển sang CONFIRMED

Scenario: Tái dựng 3D thất bại
  Given không gian sống đang ở trạng thái PROCESSING
  When quá trình tái dựng gặp lỗi và chuyển sang trạng thái FAILED
  Then khách hàng xem được trạng thái FAILED
  And hệ thống cho phép thử lại hoặc chuyển sang tạo phòng bằng MANUAL_BUILDER
```

### US-04: Đặt thử nội thất, kiểm tra tương thích vật lý và đặt mua từ bản thiết kế

- **Là:** `CUSTOMER`
- **Tôi muốn:** Đặt thử sản phẩm nội thất đang bán vào không gian 3D đã lưu, kiểm tra kích thước/va chạm và chuyển sang giỏ hàng để đặt mua
- **Để:** Chọn đúng sản phẩm vừa vặn với căn phòng thực tế trước khi mua
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AI-04, BR-AI-05, BR-SPATIAL-01, BR-SPATIAL-05

```gherkin
Scenario: Đặt thử nội thất, kiểm tra va chạm và thêm vào giỏ hàng
  Given khách hàng có một không gian sống ở trạng thái CONFIRMED
  And trên nền tảng có sản phẩm nội thất đang được bán
  When khách hàng đặt thử sản phẩm đó vào bản thiết kế 3D
  Then hệ thống kiểm tra kích thước và va chạm dựa trên dữ liệu không gian đã xác nhận
  And khách hàng có thể chuyển sản phẩm từ bản thiết kế vào giỏ hàng để đặt mua

Scenario: Chặn kiểm tra tương thích vật lý khi chưa xác nhận kích thước phòng
  Given không gian sống của khách hàng đang ở trạng thái PENDING_CONFIRMATION và chưa xác nhận kích thước
  When khách hàng yêu cầu kiểm tra kích thước và va chạm cho sản phẩm đặt thử
  Then hệ thống không khẳng định tính tương thích vật lý chính xác
  And yêu cầu khách hàng xác nhận hoặc bổ sung kích thước thực tế của căn phòng trước

Scenario: Thương mại điện tử vẫn hoạt động khi AI không khả dụng
  Given dịch vụ AI của hệ thống hiện không khả dụng
  When khách hàng xem danh mục sản phẩm, thêm sản phẩm vào giỏ hàng và đặt mua
  Then các chức năng thương mại điện tử thông thường vẫn thực hiện thành công
```

### US-05: Quản lý quyền riêng tư và xóa không gian sống cùng dữ liệu liên quan

- **Là:** `CUSTOMER`
- **Tôi muốn:** Không gian sống của mình được bảo vệ quyền riêng tư mặc định và có thể xóa không gian cùng dữ liệu liên quan khi cần
- **Để:** Kiểm soát hoàn toàn dữ liệu cá nhân về nơi ở của mình
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-DATA-02, BR-DATA-03, BR-DATA-04

```gherkin
Scenario: Khách hàng khác hoặc khách chưa đăng nhập không xem được không gian riêng tư
  Given một khách hàng đã lưu không gian sống 3D và chưa cho phép công khai
  When một người dùng khác hoặc GUEST truy cập trực tiếp vào không gian hoặc hình ảnh của phòng đó
  Then hệ thống từ chối truy cập với mã lỗi phân quyền phù hợp

Scenario: Chủ sở hữu xóa không gian sống và dữ liệu liên quan
  Given khách hàng sở hữu một không gian sống 3D đã lưu
  When khách hàng thực hiện xóa không gian sống đó
  Then hệ thống chuyển trạng thái không gian sang DELETED
  And xóa hoặc loại bỏ quyền truy cập tới mô hình 3D, bản thiết kế và mọi hình ảnh tạm còn lại liên quan
```

### US-06: Quản lý danh mục, thương hiệu (`ADMIN`) và cửa hàng, sản phẩm, biến thể, mô hình 3D, tồn kho (`SELLER`)

- **Là:** `ADMIN` và `SELLER`
- **Tôi muốn:** Quản lý danh mục/thương hiệu dùng chung, duyệt cửa hàng (`ADMIN`) và quản lý sản phẩm, biến thể, hình ảnh, mô hình 3D, tồn kho của cửa hàng mình (`SELLER`)
- **Để:** Đảm bảo dữ liệu sản phẩm và số lượng khả dụng chính xác trước khi bán cho khách hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-CATALOG-01, BR-CATALOG-02, BR-CATALOG-05, BR-CATALOG-06, BR-INV-01

```gherkin
Scenario: ADMIN duyệt cửa hàng, SELLER đăng bán và ADMIN kiểm duyệt sản phẩm/mô hình 3D
  Given một tài khoản đã đăng ký mở cửa hàng kèm thông tin xác minh ở trạng thái PENDING_APPROVAL
  When ADMIN duyệt cửa hàng chuyển sang trạng thái APPROVED
  And SELLER tạo sản phẩm mới kèm biến thể (màu sắc, chất liệu, kích thước, giá bán), hình ảnh, mô hình 3D khớp kích thước thực tế và số lượng tồn kho
  And ADMIN kiểm duyệt sản phẩm chuyển từ PENDING_REVIEW sang ACTIVE
  Then sản phẩm hiển thị bán công khai thuộc cửa hàng của SELLER đó
  And hệ thống quản lý tồn kho theo từng biến thể sản phẩm

Scenario: Chặn SELLER chưa được duyệt đăng bán hoặc sửa sản phẩm cửa hàng khác
  Given một SELLER có cửa hàng ở trạng thái PENDING_APPROVAL hoặc cố thao tác lên sản phẩm của cửa hàng khác
  When SELLER gửi yêu cầu tạo hoặc chỉnh sửa sản phẩm
  Then hệ thống từ chối thao tác với mã lỗi phân quyền phù hợp
```

### US-07: Tìm kiếm, lọc, xem chi tiết sản phẩm/cửa hàng/đánh giá và quản lý danh sách yêu thích

- **Là:** `GUEST` và `CUSTOMER`
- **Tôi muốn:** Tìm kiếm, lọc, sắp xếp, phân trang sản phẩm, xem chi tiết sản phẩm/cửa hàng/đánh giá và lưu sản phẩm yêu thích (`CUSTOMER`)
- **Để:** Dễ dàng tìm đúng sản phẩm nội thất phù hợp nhu cầu trước khi đặt thử 3D hoặc mua hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-CATALOG-03, BR-CATALOG-04

```gherkin
Scenario: Tìm kiếm, lọc, so sánh sản phẩm, xem mô hình 3D và thêm vào danh sách yêu thích
  Given hệ thống có các sản phẩm ở trạng thái ACTIVE thuộc nhiều danh mục và cửa hàng và có không gian 3D mẫu
  When CUSTOMER tìm kiếm theo từ khóa, lọc theo danh mục hoặc mức giá, so sánh sản phẩm, trải nghiệm không gian 3D mẫu và mở trang chi tiết sản phẩm
  Then hệ thống hiển thị thông tin biến thể, mô hình 3D, cửa hàng và danh sách đánh giá VISIBLE của sản phẩm
  And CUSTOMER thêm được sản phẩm đó vào danh sách yêu thích của mình

Scenario: GUEST cố thêm sản phẩm vào danh sách yêu thích
  Given người dùng đang ở vai trò GUEST chưa đăng nhập
  When người dùng gửi yêu cầu thêm sản phẩm vào danh sách yêu thích
  Then hệ thống từ chối với mã lỗi chưa xác thực
```

### US-08: Quản lý Spatial Commerce trong bản thiết kế 3D

- **Là:** `CUSTOMER`
- **Tôi muốn:** Liên kết mô hình nội thất 3D với biến thể thực tế, phân biệt đồ đã sở hữu và cần mua, theo dõi tổng chi phí, nhận cảnh báo và đề xuất thay thế
- **Để:** Dự trù ngân sách chính xác và chọn được sản phẩm thay thế phù hợp khi có món hết hàng hoặc đổi giá
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AI-01, BR-AI-06, BR-SPATIAL-01, BR-SPATIAL-02, BR-SPATIAL-03, BR-SPATIAL-04, BR-SPATIAL-06

```gherkin
Scenario: Phân biệt đồ đã sở hữu với đồ cần mua, dùng AI đề xuất theo ngân sách và so sánh phương án thiết kế
  Given khách hàng có phòng 3D ở trạng thái CONFIRMED với các nội thất gắn nhãn OWNED và TO_BUY
  When khách hàng yêu cầu AI đề xuất bố trí theo phong cách và ngân sách, lưu thành nhiều phương án để so sánh và xem bảng dự toán
  Then AI chỉ đề xuất các sản phẩm ACTIVE có thật trên nền tảng và hiển thị giá bán, tồn kho hiện hành
  And tổng chi phí chỉ cộng các sản phẩm có trạng thái TO_BUY

Scenario: Cảnh báo hết hàng hoặc đổi giá và đề xuất sản phẩm thay thế
  Given một sản phẩm TO_BUY trong bản thiết kế chuyển sang OUT_OF_STOCK, DISCONTINUED hoặc thay đổi giá bán
  When khách hàng mở lại bản thiết kế 3D
  Then hệ thống hiển thị cảnh báo rõ ràng trên sản phẩm đó
  And đề xuất các sản phẩm thay thế phù hợp với kích thước không gian và ngân sách
```

### US-09: Quản lý giỏ hàng đa nhà bán hàng và chọn sản phẩm đặt mua

- **Là:** `CUSTOMER`
- **Tôi muốn:** Thêm, sửa, xóa sản phẩm từ nhiều cửa hàng vào giỏ hàng (trực tiếp hoặc từ bản thiết kế 3D) và chọn từng phần để đặt mua
- **Để:** Chủ động mua sắm linh hoạt dù có dùng hay không dùng tính năng AI và thiết kế 3D
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-CART-01, BR-CART-02, BR-CART-03, BR-INV-02, BR-SPATIAL-05

```gherkin
Scenario: Chuyển sản phẩm từ bản thiết kế 3D hoặc thêm trực tiếp vào giỏ hàng
  Given khách hàng có sản phẩm cần mua trong bản thiết kế 3D hoặc đang xem chi tiết sản phẩm
  When khách hàng chuyển một phần hoặc toàn bộ sản phẩm TO_BUY vào giỏ hàng và chọn các sản phẩm từ nhiều SELLER để thanh toán
  Then giỏ hàng hiển thị đúng biến thể, số lượng, tổng tiền hàng và phí vận chuyển dự kiến
  And khách hàng có thể đặt mua mà không bắt buộc phải sử dụng AI hoặc không gian 3D

Scenario: Chặn đặt mua khi vượt quá tồn kho khả dụng hoặc sản phẩm vừa đổi giá/trạng thái
  Given giỏ hàng có biến thể có số lượng lớn hơn tồn kho khả dụng hoặc giá bán vừa thay đổi
  When khách hàng kiểm tra giỏ hàng hoặc nhấn tiến hành đặt hàng
  Then hệ thống chặn tạo đơn và thông báo rõ sự thay đổi giá, trạng thái hoặc tồn kho còn lại
```

### US-10: Quản lý địa chỉ nhận hàng, áp dụng mã giảm giá và đặt hàng tách đơn theo nhà bán hàng

- **Là:** `CUSTOMER`
- **Tôi muốn:** Chọn địa chỉ nhận hàng, áp dụng tối đa 1 mã cửa hàng và 1 mã toàn nền tảng, tính phí vận chuyển theo khu vực và đặt hàng
- **Để:** Hệ thống tự tách đơn theo từng nhà bán hàng, giữ tồn kho và chốt chính xác thông tin đơn hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-01, BR-ORDER-02, BR-ORDER-03, BR-ORDER-07, BR-INV-03, BR-PROMO-03, BR-PROMO-04

```gherkin
Scenario: Đặt hàng thành công với giỏ nhiều nhà bán hàng và tối đa 1 mã SHOP cùng 1 mã PLATFORM
  Given khách hàng đã chọn sản phẩm từ 2 SELLER khác nhau và chọn địa chỉ nhận hàng hợp lệ
  And khách hàng áp dụng 1 mã giảm giá SHOP hợp lệ và 1 mã giảm giá PLATFORM hợp lệ
  When khách hàng xác nhận đặt hàng
  Then hệ thống tính phí vận chuyển theo khu vực nhận hàng
  And tách thành 2 đơn hàng độc lập theo từng SELLER với thông tin sản phẩm, biến thể, kích thước, giá bán và giảm giá được lưu cố định
  And hệ thống giữ tồn kho tạm thời và ngăn tạo đơn trùng lặp nếu gửi lại cùng yêu cầu

Scenario: Chặn áp dụng vượt giới hạn mã giảm giá hoặc mã không đủ điều kiện
  Given khách hàng đang ở màn hình xác nhận đặt hàng
  When khách hàng áp dụng 2 mã cùng phạm vi SHOP hoặc áp dụng mã đã hết hạn hay chưa đạt giá trị tối thiểu
  Then hệ thống từ chối áp dụng mã không hợp lệ và hiển thị lý do cụ thể
```

### US-11: Thanh toán đơn hàng (`COD` và `ONLINE_SANDBOX`), xử lý callback và hoàn tiền

- **Là:** `CUSTOMER`
- **Tôi muốn:** Chọn thanh toán khi nhận hàng (`COD`) hoặc thanh toán trực tuyến qua cổng Sandbox (`ONLINE_SANDBOX`) và được hoàn tiền khi hủy/đổi trả hợp lệ
- **Để:** Hoàn tất giao dịch an toàn, không bị ghi nhận trùng lặp hoặc mất quyền lợi khi hoàn đơn
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-INV-04

```gherkin
Scenario: Thanh toán ONLINE_SANDBOX thành công và chống ghi nhận callback trùng lặp
  Given đơn hàng của khách hàng chọn phương thức ONLINE_SANDBOX với trạng thái thanh toán PENDING
  When cổng thanh toán Sandbox gửi thông báo giao dịch thành công nhiều lần cho cùng một mã giao dịch
  Then hệ thống chỉ ghi nhận giao dịch thành công một lần vào lịch sử và chuyển PaymentStatus sang PAID
  And trạng thái đơn hàng OrderStatus vẫn được quản lý độc lập

Scenario: Giao dịch ONLINE_SANDBOX thất bại hoặc hết hạn thanh toán
  Given đơn hàng đang giữ hàng tạm thời và chờ thanh toán ONLINE_SANDBOX
  When cổng thanh toán báo FAILED hoặc quá thời hạn thanh toán chuyển sang EXPIRED
  Then hệ thống cập nhật PaymentStatus tương ứng và thông báo cho khách hàng
  And khi đơn hết hạn thanh toán, hệ thống hủy đơn và giải phóng số lượng tồn kho đã giữ
```

### US-12: Theo dõi, hủy đơn, xác nhận nhận hàng và gửi yêu cầu đổi trả/hoàn tiền

- **Là:** `CUSTOMER`
- **Tôi muốn:** Theo dõi trạng thái từng đơn hàng theo nhà bán hàng, hủy đơn trước khi bàn giao vận chuyển, xác nhận đã nhận hàng và gửi yêu cầu đổi trả/hoàn tiền
- **Để:** Kiểm soát quá trình giao nhận và bảo vệ quyền lợi sau khi mua hàng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-04, BR-ORDER-06, BR-INV-04

```gherkin
Scenario: Hủy đơn trước khi bàn giao đơn vị vận chuyển và giải phóng tồn kho
  Given đơn hàng của khách hàng đang ở trạng thái PENDING_CONFIRMATION, CONFIRMED hoặc PREPARING
  When khách hàng gửi yêu cầu hủy đơn
  Then trạng thái đơn chuyển sang CANCELLED và tồn kho đã giữ được giải phóng
  And nếu đơn đã PAID thì hệ thống kích hoạt hoàn tiền

Scenario: Chặn hủy đơn khi đã bàn giao cho đơn vị vận chuyển
  Given đơn hàng của khách hàng đang ở trạng thái SHIPPING trở đi
  When khách hàng cố gắng hủy đơn trực tiếp
  Then hệ thống từ chối hủy đơn và hướng dẫn sử dụng luồng xác nhận/đổi trả khi nhận hàng
```

### US-13: Xử lý đơn hàng, cập nhật vận chuyển thủ công, xử lý đổi trả và xem báo cáo cửa hàng

- **Là:** `SELLER`
- **Tôi muốn:** Tiếp nhận và cập nhật tiến độ đơn hàng thủ công, xử lý yêu cầu hủy/đổi trả/hoàn tiền và xem thống kê doanh thu, tồn kho cửa hàng mình
- **Để:** Vận hành bán hàng hiệu quả mà không cần tích hợp đơn vị vận chuyển thực tế trong MVP
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-ORDER-05, BR-ORDER-06, BR-INV-05, BR-REPORT-01

```gherkin
Scenario: SELLER xác nhận, cập nhật vận chuyển thủ công và chỉ nhập lại kho khi hàng hoàn về
  Given cửa hàng của SELLER có đơn hàng mới ở trạng thái PENDING_CONFIRMATION
  When SELLER xác nhận đơn, chuẩn bị hàng, cập nhật trạng thái SHIPPING thủ công và sau đó xử lý một đơn hoàn trả thực tế về kho (RETURNED)
  Then trạng thái đơn hàng cập nhật đúng luồng và thông báo được gửi cho khách hàng
  And tồn kho chỉ được cộng lại sau khi hàng thực tế được xác nhận đã hoàn về kho (RETURNED)

Scenario: Chặn SELLER xem hoặc cập nhật đơn hàng và báo cáo của cửa hàng khác
  Given SELLER đang đăng nhập hợp lệ
  When SELLER gửi yêu cầu truy cập đơn hàng hoặc báo cáo doanh thu thuộc cửa hàng khác
  Then hệ thống từ chối truy cập với mã lỗi phân quyền phù hợp
```

### US-14: Khuyến mãi, đánh giá sản phẩm, kiểm duyệt vi phạm và thống kê nền tảng

- **Là:** `CUSTOMER`, `SELLER` và `ADMIN`
- **Tôi muốn:** Tạo khuyến mãi (`SELLER`/`ADMIN`), đánh giá sản phẩm sau khi hoàn thành mua và báo cáo vi phạm (`CUSTOMER`), phản hồi đánh giá (`SELLER`), kiểm duyệt nội dung và xem thống kê toàn nền tảng (`ADMIN`)
- **Để:** Thúc đẩy bán hàng minh bạch và giữ chất lượng cộng đồng đánh giá trên toàn nền tảng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-PROMO-01, BR-PROMO-02, BR-REVIEW-01, BR-REVIEW-02, BR-REVIEW-03, BR-REVIEW-04, BR-REPORT-02

```gherkin
Scenario: Đánh giá sản phẩm sau khi đơn hàng COMPLETED và kiểm duyệt vi phạm
  Given CUSTOMER đã có đơn hàng ở trạng thái COMPLETED chứa sản phẩm A
  When CUSTOMER gửi đánh giá 5 sao kèm nhận xét và hình ảnh thực tế, sau đó SELLER phản hồi đánh giá đó
  Then đánh giá hiển thị ở trạng thái VISIBLE trên trang chi tiết sản phẩm
  And khi có báo cáo vi phạm (REPORTED), ADMIN có thể kiểm duyệt chuyển sang HIDDEN hoặc giữ VISIBLE và xem thống kê tổng quan nền tảng

Scenario: Chặn CUSTOMER đánh giá sản phẩm khi chưa hoàn thành giao dịch mua
  Given CUSTOMER chưa từng mua sản phẩm B hoặc đơn hàng chứa sản phẩm B chưa ở trạng thái COMPLETED
  When CUSTOMER gửi yêu cầu tạo đánh giá cho sản phẩm B
  Then hệ thống từ chối tạo đánh giá với thông báo không đủ điều kiện
```

### US-15: Quản lý tài khoản, nâng cấp thành nhà bán hàng và xử lý tranh chấp

- **Là:** `CUSTOMER`, `SELLER` và `ADMIN`
- **Tôi muốn:** Quản lý thông tin cá nhân, đăng ký mở cửa hàng từ tài khoản khách hàng hiện có (`CUSTOMER` → kiêm `SELLER`) và quản lý người dùng, chính sách, tranh chấp (`ADMIN`)
- **Để:** Sử dụng linh hoạt cả vai trò mua và bán trên cùng tài khoản và giải quyết kịp thời tranh chấp trên nền tảng
- **Ưu tiên:** P0
- **Quy tắc liên quan:** BR-AUTH-01, BR-AUTH-02, BR-CATALOG-05

```gherkin
Scenario: CUSTOMER đăng ký mở cửa hàng và sử dụng song song cả hai vai trò sau khi được duyệt
  Given một tài khoản đang có vai trò CUSTOMER đã đăng nhập
  When người dùng gửi hồ sơ đăng ký mở cửa hàng kèm thông tin xác minh và được ADMIN duyệt sang APPROVED
  Then tài khoản đó sở hữu đồng thời vai trò CUSTOMER và SELLER mà không bị mất quyền mua sắm hoặc không gian sống đã lưu
  And người dùng có thể gửi khiếu nại tranh chấp để ADMIN tiếp nhận xử lý theo trạng thái DisputeStatus

Scenario: Chặn CUSTOMER thường truy cập chức năng quản trị tài khoản hoặc duyệt tranh chấp
  Given người dùng chỉ có vai trò CUSTOMER hoặc SELLER
  When người dùng gửi yêu cầu chỉnh sửa tài khoản người dùng khác hoặc đóng hồ sơ tranh chấp với quyền ADMIN
  Then hệ thống từ chối truy cập với mã lỗi phân quyền phù hợp
```
