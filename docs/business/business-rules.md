---
status: approved
updated: 2026-12-17
---

# Quy tắc nghiệp vụ

Nguồn chuẩn cho mọi quy tắc nghiệp vụ. Giá trị trạng thái và loại thông báo nằm ở [enum.md](enum.md). Vai trò và quyền nằm ở [rbac-matrix.md](../architecture/rbac-matrix.md). Bối cảnh sản phẩm nằm ở [PRODUCT.md](../../PRODUCT.md).

## Tài khoản và vai trò

- **BR-AUTH-01:** Một tài khoản `CUSTOMER` có thể đăng ký trở thành `SELLER` kèm thông tin xác minh cửa hàng; khi được `ADMIN` phê duyệt (`APPROVED`), tài khoản sở hữu đồng thời vai trò `CUSTOMER` và `SELLER` (các vai trò không loại trừ lẫn nhau).
- **BR-AUTH-02:** `CUSTOMER` có quyền mở tranh chấp (`DisputeStatus = OPEN`) khi `SELLER` từ chối yêu cầu trả hàng (`ReturnRequestStatus = REJECTED`) hoặc hai bên không đồng thuận, đồng thời gửi thông báo `DISPUTE_OPENED` cho `ADMIN` và `SELLER`. `ADMIN` tiếp nhận (`UNDER_REVIEW`), ra quyết định cuối (`RESOLVED`: chấp thuận hoàn tiền cho `CUSTOMER` — kích hoạt hoàn tiền trong `PaymentStatus` và nhập kho nếu có trả hàng — hoặc giữ nguyên quyết định của `SELLER`) và đóng hồ sơ (`CLOSED`).
- **BR-AUTH-03:** Hệ thống hỗ trợ đăng ký, đăng nhập và quản lý trạng thái tài khoản (`UserStatus`); tài khoản ở trạng thái `LOCKED` bị từ chối đăng nhập và truy cập mọi API yêu cầu xác thực với mã lỗi `403`.

## Tạo không gian sống và thu thập dữ liệu

```mermaid
stateDiagram-v2
  [*] --> DRAFT: CUSTOMER tạo không gian sống
  DRAFT --> CAPTURING: Bắt đầu GUIDED_SCAN hoặc IMAGE_UPLOAD
  DRAFT --> CONFIRMED: Hoàn tất MANUAL_BUILDER kèm kích thước
  DRAFT --> DELETED: Chủ sở hữu xóa không gian sống
  CAPTURING --> PROCESSING: Gửi đủ khung hình đã chọn
  CAPTURING --> NEEDS_MORE_INPUT: Thiếu chất lượng hoặc thiếu góc nhìn
  CAPTURING --> DRAFT: Quay lại chọn phương thức khác
  CAPTURING --> DELETED: Chủ sở hữu xóa không gian sống
  PROCESSING --> PENDING_CONFIRMATION: Tái dựng 3D thành công
  PROCESSING --> NEEDS_MORE_INPUT: Phát hiện thiếu góc nhìn hoặc ảnh chưa đạt
  PROCESSING --> FAILED: Tái dựng 3D thất bại
  PROCESSING --> DELETED: Chủ sở hữu xóa không gian sống
  NEEDS_MORE_INPUT --> CAPTURING: Khách hàng quét hoặc tải ảnh bổ sung
  NEEDS_MORE_INPUT --> DRAFT: Quay lại chọn phương thức khác
  NEEDS_MORE_INPUT --> DELETED: Chủ sở hữu xóa không gian sống
  PENDING_CONFIRMATION --> CONFIRMED: Khách hàng xác nhận kích thước và cấu trúc
  PENDING_CONFIRMATION --> CAPTURING: Khách hàng quay lại quét hoặc tải thêm ảnh
  PENDING_CONFIRMATION --> DELETED: Chủ sở hữu xóa không gian sống
  CONFIRMED --> PENDING_CONFIRMATION: Khách hàng mở lại điều chỉnh kích thước
  CONFIRMED --> DELETED: Chủ sở hữu xóa không gian sống
  FAILED --> PROCESSING: Khách hàng thử lại
  FAILED --> CAPTURING: Khách hàng quét hoặc tải ảnh lại
  FAILED --> DRAFT: Chuyển sang phương thức thủ công
  FAILED --> DELETED: Chủ sở hữu xóa không gian sống
  DELETED --> [*]
```

- **BR-ROOM-01:** `CUSTOMER` có thể tạo không gian sống 3D bằng một trong ba phương thức thuộc `RoomCreationMethod`: `MANUAL_BUILDER`, `IMAGE_UPLOAD`, hoặc `GUIDED_SCAN`.
- **BR-ROOM-02:** Khi dùng `GUIDED_SCAN`, hệ thống hướng dẫn khách hàng di chuyển camera, tự động lọc bỏ khung hình mờ, thiếu sáng, trùng lặp hoặc không đủ thông tin (`REJECTED_QUALITY`), kiểm tra độ bao phủ các góc chụp, rồi nén và chỉ gửi các khung hình có giá trị lên hệ thống.
- **BR-ROOM-03:** Nếu hình ảnh thu thập chưa đủ chất lượng hoặc chưa đủ góc nhìn, không gian chuyển sang `NEEDS_MORE_INPUT` và hệ thống yêu cầu thu thập hoặc quét bổ sung trước khi tiếp tục tái dựng.
- **BR-ROOM-04:** Nếu `CUSTOMER` không cấp quyền camera cho `GUIDED_SCAN`, hệ thống phải cho phép chuyển sang `IMAGE_UPLOAD` hoặc `MANUAL_BUILDER` mà không làm mất không gian đã tạo.
- **BR-ROOM-05:** Khi quá trình tái dựng ở trạng thái `FAILED`, hệ thống cho phép `CUSTOMER` thử lại với dữ liệu tạm hiện có, quét lại hoặc chuyển sang `MANUAL_BUILDER`.

## Vai trò AI và xác nhận kích thước

- **BR-AI-01:** AI đóng vai trò hỗ trợ: đánh giá chất lượng hình ảnh; nhận diện tường, sàn, trần, cửa ra vào, cửa sổ, vật thể và nội thất hiện có; ước lượng chiều sâu và cấu trúc; phát hiện khu vực chưa quét đầy đủ; hỗ trợ tái dựng mô hình 3D; đề xuất bố trí nội thất, tìm kiếm sản phẩm bằng hình ảnh và lựa chọn sản phẩm theo phong cách, nhu cầu, ngân sách.
- **BR-AI-02:** AI không được tự khẳng định kích thước căn phòng là chính xác tuyệt đối. Sau khi tái dựng, không gian phải ở trạng thái `PENDING_CONFIRMATION` để `CUSTOMER` xác nhận hoặc điều chỉnh kích thước, cấu trúc và bố cục.
- **BR-AI-03:** Nếu AI không xác định được kích thước thực tế từ ảnh khi mô hình đang ở `PENDING_CONFIRMATION`, hệ thống phải yêu cầu `CUSTOMER` nhập kích thước tham chiếu ngay tại bước xác nhận trước khi chuyển sang `CONFIRMED`.
- **BR-AI-04:** Hệ thống chặn thực hiện kiểm tra tính tương thích vật lý (kích thước và va chạm) của đồ nội thất khi không gian chưa ở trạng thái `CONFIRMED` (trả mã `409`).
- **BR-AI-05:** Khi dịch vụ AI không khả dụng, các chức năng thương mại điện tử thông thường (xem sản phẩm, giỏ hàng, đặt hàng, thanh toán) và tạo/thiết kế phòng thủ công bằng `MANUAL_BUILDER` vẫn phải hoạt động bình thường.
- **BR-AI-06:** AI chỉ được đề xuất các sản phẩm thực tế đang tồn tại ở trạng thái `ACTIVE` trên nền tảng; cấm tự tạo sản phẩm, giá bán hoặc thông số kích thước không có thật.

## Quản lý dữ liệu và quyền riêng tư

- **BR-DATA-01:** Cấm tải lên video gốc và cấm lưu trữ file video căn phòng dưới mọi hình thức (trên máy chủ, cơ sở dữ liệu hoặc dịch vụ lưu trữ đám mây).
- **BR-DATA-02:** Hình ảnh đầu vào phục vụ quét phòng chỉ được lưu trữ tạm thời (`STORED_TEMPORARILY`) trong thời gian cần thiết để xử lý hoặc thực hiện lại tác vụ thất bại, và phải tự động xóa (`PURGED`) khi không còn cần thiết hoặc khi hết thời hạn lưu trữ.
- **BR-DATA-03:** Hệ thống chỉ lưu trữ lâu dài mô hình 3D, dữ liệu cấu trúc căn phòng và bản thiết kế của khách hàng. Trong MVP, mọi không gian sống và hình ảnh quét phòng của `CUSTOMER` luôn riêng tư, không chia sẻ công khai.
- **BR-DATA-04:** Chủ sở hữu (`CUSTOMER`) có quyền xóa không gian sống của mình cùng các dữ liệu liên quan (`DELETED`).

## Sản phẩm và danh mục

- **BR-CATALOG-01:** `ADMIN` quản lý danh mục và thương hiệu dùng chung toàn nền tảng; `SELLER` chỉ được tạo, sửa, ẩn/xóa sản phẩm, biến thể, hình ảnh và mô hình 3D thuộc cửa hàng của chính mình.
- **BR-CATALOG-02:** Mỗi sản phẩm quản lý theo biến thể (`ProductVariantStatus`) gồm màu sắc, chất liệu, kích thước, giá bán; cho phép dùng chung mô hình 3D theo sản phẩm hoặc nhóm kích thước (không bắt buộc mỗi biến thể màu/chất liệu có file 3D riêng), nhưng kích thước mô hình 3D phải tương ứng với thông số thực tế của sản phẩm.
- **BR-CATALOG-03:** Mọi người dùng (`GUEST`, `CUSTOMER`) đều có thể tìm kiếm, lọc, so sánh, sắp xếp, phân trang danh sách sản phẩm, xem chi tiết sản phẩm, mô hình 3D, thông tin cửa hàng, đánh giá sản phẩm và trải nghiệm không gian 3D mẫu.
- **BR-CATALOG-04:** `CUSTOMER` có thể thêm hoặc xóa sản phẩm trong danh sách sản phẩm yêu thích của mình.
- **BR-CATALOG-05:** `SELLER` đăng ký mở cửa hàng kèm thông tin xác minh ở trạng thái `PENDING_APPROVAL`; chỉ khi `ADMIN` duyệt sang `APPROVED` mới được đăng bán sản phẩm. Khi `ADMIN` tạm khóa cửa hàng vi phạm sang `SUSPENDED`, toàn bộ sản phẩm của cửa hàng bị ẩn khỏi sàn và không cho đặt đơn mới; các đơn hàng đã tạo trước đó vẫn tiếp tục xử lý giao nhận và trả hàng bình thường (trường hợp cửa hàng ngừng hợp tác, `ADMIN` xử lý qua luồng tranh chấp).
- **BR-CATALOG-06:** Sản phẩm mới tạo ở trạng thái `PENDING_REVIEW` chờ `ADMIN` kiểm duyệt sang `ACTIVE`. Khi sản phẩm đang `ACTIVE`, hệ thống chỉ chuyển lại về `PENDING_REVIEW` nếu `SELLER` sửa hình ảnh, mô hình 3D hoặc thông số kích thước; việc cập nhật giá bán hoặc tồn kho không ẩn sản phẩm.
- **BR-CATALOG-07:** Tình trạng hết hàng của sản phẩm được suy ra động khi tổng tồn kho khả dụng của tất cả biến thể `ACTIVE` bằng `0`, không lưu thành trạng thái trong `ProductStatus`.

## Quản lý tồn kho

- **BR-INV-01:** Tồn kho được quản lý theo từng biến thể sản phẩm bằng cơ chế giữ chỗ (`availableStock = totalStock - reservedStock`); hệ thống tự động cập nhật số lượng khả dụng khi phát sinh giao dịch.
- **BR-INV-02:** Không cho phép thêm vượt quá hoặc đặt mua vượt quá `availableStock` tại thời điểm tạo đơn.
- **BR-INV-03:** Khi khách hàng tạo đơn (cả `COD` và `ONLINE_SANDBOX`), hệ thống tăng `reservedStock` ngay cho các biến thể trong đơn (chưa trừ `totalStock`) để tránh bán trùng.
- **BR-INV-04:** Khi đơn hàng bị hủy trước khi bàn giao đơn vị vận chuyển hoặc giao dịch `ONLINE_SANDBOX` hết hạn thanh toán (`EXPIRED`), hệ thống tự động giảm `reservedStock` tương ứng.
- **BR-INV-05:** Khi bàn giao đơn vị vận chuyển (`SHIPPING`), hệ thống trừ thật `totalStock` và giảm `reservedStock` tương ứng; chỉ cộng lại `totalStock` khi hàng thực tế được xác nhận hoàn về kho của nhà bán hàng (`ReturnRequestStatus = ITEM_RETURNED` hoặc `OrderStatus = RETURNED_TO_SELLER`).

## Giỏ hàng và đặt hàng

```mermaid
stateDiagram-v2
  [*] --> PENDING_CONFIRMATION: Tạo đơn theo SELLER (online chờ PAID mới hiện cho SELLER)
  PENDING_CONFIRMATION --> CONFIRMED: SELLER xác nhận đơn
  PENDING_CONFIRMATION --> CANCELLED: CUSTOMER hủy, SELLER từ chối, hết hạn thanh toán hoặc quá hạn xác nhận 48h
  CONFIRMED --> PREPARING: SELLER chuẩn bị hàng
  CONFIRMED --> CANCELLED: CUSTOMER hoặc SELLER hủy (có lý do)
  PREPARING --> SHIPPING: SELLER bàn giao đơn vị vận chuyển
  PREPARING --> CANCELLED: CUSTOMER hoặc SELLER hủy (có lý do)
  SHIPPING --> DELIVERED: Cập nhật đã giao hàng
  SHIPPING --> DELIVERY_FAILED: Giao hàng thất bại
  DELIVERY_FAILED --> SHIPPING: Giao lại
  DELIVERY_FAILED --> RETURNED_TO_SELLER: Không giao lại được, hàng hoàn về kho
  RETURNED_TO_SELLER --> [*]
  DELIVERED --> COMPLETED: CUSTOMER xác nhận nhận hàng hoặc tự động sau N ngày (khi không có ReturnRequest/Dispute mở)
  COMPLETED --> [*]
  CANCELLED --> [*]
```

- **BR-CART-01:** `CUSTOMER` có thể thêm, xóa, cập nhật số lượng và chọn biến thể trong giỏ hàng chứa sản phẩm từ nhiều `SELLER`; không bắt buộc sử dụng AI hoặc thiết kế 3D mới được mua hàng.
- **BR-CART-02:** `CUSTOMER` có thể chọn từng sản phẩm hoặc từng nhóm sản phẩm trong giỏ hàng để đặt mua; hệ thống tính tổng tiền hàng, phí vận chuyển và giảm giá theo phần được chọn.
- **BR-CART-03:** Trước khi tạo đơn hàng, hệ thống phải kiểm tra lại giá bán hiện hành, `ProductStatus`/`ProductVariantStatus` (`ACTIVE`) và `availableStock` của từng biến thể; nếu có thay đổi hoặc không đủ hàng, phải báo rõ và chặn đặt đơn (`409`).
- **BR-ORDER-01:** Khi đặt hàng từ giỏ chứa sản phẩm của nhiều nhà bán hàng, hệ thống tự động phân tách thành từng đơn hàng độc lập theo mỗi `SELLER`.
- **BR-ORDER-02:** Tại thời điểm đặt hàng, đơn hàng phải lưu snapshot thông tin sản phẩm, biến thể, kích thước, giá bán, giảm giá đã phân bổ tới từng dòng hàng (`allocatedDiscount`) và phí vận chuyển; mọi chỉnh sửa sản phẩm của `SELLER` sau đó không làm thay đổi dữ liệu đơn hàng đã tạo.
- **BR-ORDER-03:** Hệ thống phải ngăn chặn tạo đơn hàng trùng lặp (chống gửi lặp yêu cầu đặt hàng).
- **BR-ORDER-04:** `CUSTOMER` chỉ được hủy đơn khi đơn chưa bàn giao cho đơn vị vận chuyển (`PENDING_CONFIRMATION`, `CONFIRMED`, `PREPARING`).
- **BR-ORDER-05:** Trong MVP, chưa tích hợp API đơn vị vận chuyển thực tế; `SELLER` cập nhật thông tin và trạng thái vận chuyển thủ công.
- **BR-ORDER-06:** Yêu cầu trả hàng và hoàn tiền (`ReturnRequestStatus`) là thực thể riêng theo từng món hàng trong đơn ở trạng thái `DELIVERED` (MVP không hỗ trợ đổi sang sản phẩm/biến thể khác); `SELLER` tiếp nhận và chấp thuận (`APPROVED`) hoặc từ chối (`REJECTED`) đối với đơn hàng thuộc cửa hàng mình.
- **BR-ORDER-07:** Phí vận chuyển trong MVP được tính riêng cho từng đơn hàng của mỗi `SELLER` theo khu vực dựa trên địa chỉ nhận hàng của khách hàng.
- **BR-ORDER-08:** Đơn hàng dùng phương thức `ONLINE_SANDBOX` chỉ hiển thị cho `SELLER` xử lý xác nhận sau khi `PaymentStatus = PAID`.
- **BR-ORDER-09:** `SELLER` có quyền từ chối đơn ở `PENDING_CONFIRMATION` hoặc hủy đơn ở `CONFIRMED`/`PREPARING` (bắt buộc nhập lý do); khi đó hệ thống giảm `reservedStock` và kích hoạt hoàn tiền nếu đơn đã `PAID`.
- **BR-ORDER-10:** Khi đơn ở trạng thái `DELIVERED` đang có `ReturnRequest` hoặc `Dispute` chưa đóng thì tạm dừng bộ đếm `N` ngày tự chuyển `COMPLETED`. Nếu `ReturnRequest` bị `REJECTED`, đơn giữ ở `DELIVERED` thêm `K` ngày để `CUSTOMER` mở tranh chấp nếu muốn; hết thời hạn `N` ngày (không có yêu cầu mở) hoặc `K` ngày (không mở tranh chấp) hoặc tranh chấp đóng theo hướng giữ quyết định của `SELLER` thì đơn tự động chuyển sang `COMPLETED` và kết thúc hẳn.
- **BR-ORDER-11:** Khi đơn ở `DELIVERY_FAILED` không giao lại được và hàng hoàn thực tế về kho, đơn chuyển sang trạng thái cuối `RETURNED_TO_SELLER`, nhập lại `totalStock` (`BR-INV-05`) và nếu đơn đã `PAID` thì kích hoạt hoàn tiền toàn phần trong `PaymentStatus`.
- **BR-ORDER-12:** Tài khoản giữ đồng thời vai trò `CUSTOMER` và `SELLER` bị cấm thêm sản phẩm thuộc cửa hàng của chính mình vào giỏ hàng, đặt mua hoặc tự đánh giá (chặn `403`). Để tránh đơn kẹt, đơn `PENDING_CONFIRMATION` quá `48 giờ` mà `SELLER` không xác nhận sẽ tự động chuyển `CANCELLED` (nhả `reservedStock`, hoàn tiền nếu đã `PAID`); yêu cầu trả hàng `PENDING` quá `3 ngày` mà `SELLER` không phản hồi sẽ tự động cho phép `CUSTOMER` mở tranh chấp (`DisputeStatus = OPEN`).

## Thanh toán

- **BR-PAY-01:** MVP hỗ trợ hai phương thức thuộc `PaymentMethod`: `COD` và `ONLINE_SANDBOX` (môi trường thử nghiệm, không giao dịch tiền thật, không ví điện tử nội bộ, không đối soát/giải ngân tự động). Một lượt checkout nhiều đơn con dùng **1 giao dịch `ONLINE_SANDBOX` chung** (gắn tới các đơn con); còn **`COD` tạo 1 giao dịch riêng cho từng đơn con**.
- **BR-PAY-02:** `PaymentStatus` được quản lý độc lập với `OrderStatus`; mọi giao dịch thanh toán đều phải lưu lịch sử. Với `COD`, giao dịch riêng của từng đơn con chuyển `PENDING → PAID` khi chính đơn con đó đạt trạng thái `DELIVERED`.
- **BR-PAY-03:** Hệ thống xử lý thông báo kết quả (callback/webhook) từ cổng thanh toán Sandbox để cập nhật thành công (`PAID`), thất bại (`FAILED`) hoặc hết hạn (`EXPIRED`).
- **BR-PAY-04:** Ngăn chặn ghi nhận giao dịch trùng lặp khi nhận thông báo lặp từ cổng thanh toán.
- **BR-PAY-05:** Thực hiện hoàn tiền toàn phần (`REFUNDED`) hoặc một phần (`PARTIALLY_REFUNDED`) khi giao dịch đã `PAID` có đơn con bị hủy, giao thất bại hoàn kho (`RETURNED_TO_SELLER`), hoặc trả hàng được chấp thuận (`ReturnRequest`/`Dispute`). Khi trả từng món hợp lệ, số tiền hoàn bằng giá trị thực trả của món đó (`subtotal - allocatedDiscount`, không hoàn phí vận chuyển trừ khi trả toàn bộ đơn do lỗi của cửa hàng).
- **BR-PAY-06:** Hoàn tiền thực hiện theo quy trình 2 bước an toàn: tạo `RefundRecord` ở trạng thái `PENDING` trước khi gọi cổng thanh toán; chỉ chuyển `RefundRecord` sang `SUCCEEDED`, cập nhật `PaymentStatus` (`PARTIALLY_REFUNDED`/`REFUNDED`) và kết thúc `ReturnRequest` sang `COMPLETED` sau khi cổng thanh toán xác nhận thành công (nếu lỗi giữ `FAILED` để thử lại). Với đơn `COD` đã `PAID`, hoàn tiền thực hiện qua chuyển khoản thủ công (`MANUAL_BANK_TRANSFER`) kèm ảnh minh chứng riêng tư và xác nhận của `SELLER`/`ADMIN`. Nếu đơn hủy trước khi thu tiền thì `PaymentStatus` chuyển sang `CANCELLED`. Nếu webhook Stripe báo `PAID` sau khi giao dịch đã `EXPIRED` và kho đã nhả, hệ thống **không** mở lại đơn mà tự động gọi Stripe Refund toàn phần (`LATE_PAYMENT_AFTER_EXPIRY`), thông báo `CUSTOMER` và cảnh báo `ADMIN`.

## Khuyến mãi

- **BR-PROMO-01:** `SELLER` tạo mã giảm giá phạm vi `SHOP` cho cửa hàng của mình; `ADMIN` tạo chương trình giảm giá phạm vi `PLATFORM`.
- **BR-PROMO-02:** Khuyến mãi hỗ trợ `DiscountType` là `FIXED_AMOUNT` hoặc `PERCENTAGE`, kèm thời hạn hiệu lực, giá trị đơn hàng tối thiểu và giới hạn lượt sử dụng.
- **BR-PROMO-03:** Hệ thống kiểm tra đầy đủ điều kiện áp dụng mã giảm giá trước khi xác nhận đơn hàng.
- **BR-PROMO-04:** Mỗi đơn hàng được áp dụng tối đa 1 mã `SHOP` và 1 mã `PLATFORM` (không cộng dồn nhiều mã cùng phạm vi; không triển khai Flash Sale, tích điểm thành viên hoặc khuyến mãi kết hợp nhiều tầng). Khi checkout tách nhiều đơn con, mức giảm của mã `PLATFORM` được phân bổ theo tỷ lệ giá trị hàng của từng đơn con, và cả giảm giá `SHOP` lẫn `PLATFORM` đều phân bổ tiếp xuống từng dòng sản phẩm (`OrderItem`) theo tỷ lệ giá trị dòng hàng để làm căn cứ hoàn tiền từng món.
- **BR-PROMO-05:** Lượt sử dụng mã giảm giá (`PromotionUsage`) được hoàn lại cho mã khi toàn bộ đơn hàng áp dụng mã đó bị hủy trước khi bàn giao vận chuyển (`SHIPPING`) hoặc khi giao dịch `ONLINE_SANDBOX` hết hạn thanh toán (`EXPIRED`). Không hoàn lượt sử dụng khi chỉ trả hàng một phần món sau trạng thái `DELIVERED`.

## Đánh giá sản phẩm

- **BR-REVIEW-01:** Chỉ `CUSTOMER` đã có đơn hàng ở trạng thái `COMPLETED` chứa sản phẩm đó mới được phép tạo đánh giá (1 đến 5 sao, nhận xét và hình ảnh thực tế).
- **BR-REVIEW-02:** `SELLER` chỉ được tạo và chỉnh sửa phản hồi của mình đối với đánh giá thuộc cửa hàng mình; không được chỉnh sửa hoặc xóa nội dung đánh giá của khách hàng.
- **BR-REVIEW-03:** Mọi người dùng đã đăng nhập (`CUSTOMER`, `SELLER`) đều có thể báo cáo đánh giá vi phạm (`REPORTED`).
- **BR-REVIEW-04:** `ADMIN` có quyền kiểm duyệt để giữ hiển thị (`VISIBLE`) hoặc ẩn (`HIDDEN`) các đánh giá vi phạm.

## Spatial Commerce

- **BR-SPATIAL-01:** Trong bản thiết kế không gian sống (`PENDING_CONFIRMATION` hoặc `CONFIRMED`), chỉ các đồ nội thất dự định mua (`TO_BUY`) bắt buộc liên kết với sản phẩm và biến thể thực tế đang bán, hiển thị giá bán và `availableStock`; đồ khách đã sở hữu (`OWNED`) là khối hình đại diện theo kích thước thực tế để kiểm tra bố cục và va chạm.
- **BR-SPATIAL-02:** Bản thiết kế phân biệt nội thất theo `DesignItemOwnership`: `OWNED` (đã sở hữu) và `TO_BUY` (cần mua); hệ thống chỉ tính tổng chi phí cho các sản phẩm `TO_BUY`.
- **BR-SPATIAL-03:** Hệ thống cảnh báo trong bản thiết kế khi sản phẩm `TO_BUY` hết hàng (tồn kho biến thể `availableStock` bằng `0`), ngừng kinh doanh (`DISCONTINUED`), tạm ẩn (`INACTIVE`) hoặc có thay đổi giá bán so với lúc đặt thử.
- **BR-SPATIAL-04:** Khi có sản phẩm không khả dụng hoặc vượt ngân sách, hệ thống đề xuất sản phẩm thay thế phù hợp với kích thước không gian và ngân sách.
- **BR-SPATIAL-05:** `CUSTOMER` có thể chuyển toàn bộ hoặc một phần sản phẩm `TO_BUY` trong bản thiết kế sang giỏ hàng để đặt mua.
- **BR-SPATIAL-06:** `CUSTOMER` có thể tạo nhiều không gian sống, lưu và so sánh nhiều phương án thiết kế trên cùng một không gian (di chuyển, xoay, thêm/xóa nội thất và đổi biến thể).

## Thông báo và báo cáo thống kê

- **BR-NOTIF-01:** Mọi người dùng đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) chỉ được xem danh sách và đánh dấu đã đọc thông báo gửi tới chính mình; truy cập thông báo của người dùng khác bị chặn với mã `403`.
- **BR-NOTIF-02:** Hệ thống tách biệt 3 kênh để tránh spam chuông thông báo:
  - **Thông báo trên chuông** (lưu CSDL, có trạng thái đã đọc/chưa đọc, thuộc 12 mã `NotificationType` trong `enum.md` và đẩy realtime qua Socket.IO): chỉ tạo cho sự kiện bất đồng bộ quan trọng từ hệ thống hoặc vai trò khác tác động; riêng `ORDER_CANCELLED` chỉ gửi cho bên còn lại (không gửi lại cho người tự hủy).
  - **Toast / cập nhật trạng thái UI tức thời** (không lưu bản ghi chuông): thao tác người dùng vừa thực hiện (thêm vào giỏ hàng, đặt hàng thành công, lưu địa chỉ...), cảnh báo thiếu góc quét camera và cập nhật tiến trình tái dựng phòng 3D (hiển thị theo `RoomSpaceStatus` kèm đẩy realtime khi đang mở ứng dụng).
  - **Badge đếm trên Admin Dashboard** (truy vấn trực tiếp theo trạng thái, không tạo bản ghi chuông): số sản phẩm chờ duyệt (`PENDING_REVIEW`) và số đánh giá bị báo cáo (`REPORTED`).
- **BR-REPORT-01:** `SELLER` được xem thống kê doanh thu, số lượng đơn hàng, sản phẩm bán chạy và tình trạng tồn kho thuộc cửa hàng mình.
- **BR-REPORT-02:** `ADMIN` được xem thống kê số lượng người dùng, cửa hàng, sản phẩm, đơn hàng, tổng giá trị giao dịch và danh sách báo cáo vi phạm toàn nền tảng.

## Quy tắc chung

- Cô lập lỗi AI: sự cố ở pipeline đánh giá ảnh hoặc tái dựng 3D không được làm gián đoạn luồng duyệt sản phẩm, giỏ hàng, đặt hàng và thanh toán.
- Quyền riêng tư mặc định: mọi không gian sống và ảnh quét của `CUSTOMER` luôn riêng tư trong MVP.
- Thời hạn vận hành mặc định (cấu hình qua biến môi trường): `N = 7 ngày` tự chuyển `DELIVERED → COMPLETED`; `K = 3 ngày` để `CUSTOMER` mở tranh chấp sau khi `ReturnRequest` bị `REJECTED`; hạn thanh toán `ONLINE_SANDBOX = 30 phút`; hạn `SELLER` xác nhận đơn `PENDING_CONFIRMATION = 48 giờ`; hạn `SELLER` phản hồi `ReturnRequest = 3 ngày`; thời hạn lưu trữ tạm ảnh quét phòng (`STORED_TEMPORARILY`) = `24 giờ`.

## Chưa chốt

- Giới hạn số lượng khung hình, dung lượng ảnh nén tối đa và số không gian sống mỗi `CUSTOMER`.
- Cơ chế kiểm tra tự động kích thước bounding box của file 3D và ngưỡng sai số cho phép (chốt ở Giai đoạn 3).
- Xóa cứng hay ẩn mềm khi `CUSTOMER` xóa không gian sống đã có bản thiết kế từng liên kết với đơn hàng đã đặt.
