---
status: draft
updated: 2026-12-14
---

# Quy tắc nghiệp vụ

Nguồn chuẩn cho mọi quy tắc nghiệp vụ. Giá trị trạng thái và loại thông báo nằm ở [enum.md](enum.md). Vai trò và quyền nằm ở [rbac-matrix.md](../architecture/rbac-matrix.md). Bối cảnh sản phẩm nằm ở [PRODUCT.md](../../PRODUCT.md).

## Tài khoản và vai trò

- **BR-AUTH-01:** Một tài khoản `CUSTOMER` có thể đăng ký trở thành `SELLER` kèm thông tin xác minh cửa hàng; khi được `ADMIN` phê duyệt (`APPROVED`), tài khoản sở hữu đồng thời vai trò `CUSTOMER` và `SELLER` (các vai trò không loại trừ lẫn nhau).
- **BR-AUTH-02:** `ADMIN` có quyền quản lý tài khoản người dùng, quản lý chính sách/quy định nền tảng và hỗ trợ giải quyết tranh chấp (`DisputeStatus`) giữa `CUSTOMER` và `SELLER`.

## Tạo không gian sống và thu thập dữ liệu

```mermaid
stateDiagram-v2
  [*] --> DRAFT: CUSTOMER tạo không gian sống
  DRAFT --> CAPTURING: Bắt đầu GUIDED_SCAN hoặc IMAGE_UPLOAD
  DRAFT --> CONFIRMED: Hoàn tất MANUAL_BUILDER kèm kích thước
  CAPTURING --> NEEDS_MORE_INPUT: Thiếu chất lượng hoặc thiếu góc nhìn
  NEEDS_MORE_INPUT --> CAPTURING: Khách hàng quét hoặc tải ảnh bổ sung
  CAPTURING --> PROCESSING: Gửi đủ khung hình đã chọn
  PROCESSING --> PENDING_CONFIRMATION: Tái dựng 3D thành công
  PROCESSING --> NEEDS_MORE_INPUT: Phát hiện thiếu góc nhìn hoặc cần kích thước tham chiếu
  PROCESSING --> FAILED: Tái dựng 3D thất bại
  FAILED --> PROCESSING: Khách hàng thử lại
  FAILED --> DRAFT: Chuyển sang phương thức thủ công
  PENDING_CONFIRMATION --> CONFIRMED: Khách hàng xác nhận kích thước và cấu trúc
  CONFIRMED --> PENDING_CONFIRMATION: Khách hàng mở lại điều chỉnh kích thước
  CONFIRMED --> DELETED: Chủ sở hữu xóa không gian sống
  DRAFT --> DELETED: Chủ sở hữu xóa không gian sống
  FAILED --> DELETED: Chủ sở hữu xóa không gian sống
  DELETED --> [*]
```

- **BR-ROOM-01:** `CUSTOMER` có thể tạo không gian sống 3D bằng một trong ba phương thức thuộc `RoomCreationMethod`: `MANUAL_BUILDER`, `IMAGE_UPLOAD`, hoặc `GUIDED_SCAN`.
- **BR-ROOM-02:** Khi dùng `GUIDED_SCAN`, hệ thống hướng dẫn khách hàng di chuyển camera, tự động lọc bỏ khung hình mờ, thiếu sáng, trùng lặp hoặc không đủ thông tin (`REJECTED_QUALITY`), kiểm tra độ bao phủ các góc chụp, rồi nén và chỉ gửi các khung hình có giá trị lên hệ thống.
- **BR-ROOM-03:** Nếu hình ảnh thu thập chưa đủ chất lượng hoặc chưa đủ góc nhìn, không gian chuyển sang `NEEDS_MORE_INPUT` và hệ thống yêu cầu thu thập hoặc quét bổ sung trước khi tiếp tục tái dựng.
- **BR-ROOM-04:** Nếu `CUSTOMER` không cấp quyền camera cho `GUIDED_SCAN`, hệ thống phải cho phép chuyển sang `IMAGE_UPLOAD` hoặc `MANUAL_BUILDER` mà không làm mất không gian đã tạo.
- **BR-ROOM-05:** Khi quá trình tái dựng ở trạng thái `FAILED`, hệ thống cho phép `CUSTOMER` thử lại với dữ liệu tạm hiện có hoặc chuyển sang `MANUAL_BUILDER`.

## Vai trò AI và xác nhận kích thước

- **BR-AI-01:** AI đóng vai trò hỗ trợ: đánh giá chất lượng hình ảnh; nhận diện tường, sàn, trần, cửa ra vào, cửa sổ, vật thể và nội thất hiện có; ước lượng chiều sâu và cấu trúc; phát hiện khu vực chưa quét đầy đủ; hỗ trợ tái dựng mô hình 3D; đề xuất bố trí nội thất, tìm kiếm sản phẩm bằng hình ảnh và lựa chọn sản phẩm theo phong cách, nhu cầu, ngân sách.
- **BR-AI-02:** AI không được tự khẳng định kích thước căn phòng là chính xác tuyệt đối. Sau khi tái dựng, không gian phải ở trạng thái `PENDING_CONFIRMATION` để `CUSTOMER` xác nhận hoặc điều chỉnh kích thước, cấu trúc và bố cục.
- **BR-AI-03:** Nếu AI không xác định được kích thước thực tế từ ảnh, hệ thống phải yêu cầu `CUSTOMER` nhập kích thước tham chiếu trước khi hoàn tất xác nhận.
- **BR-AI-04:** Hệ thống chỉ thực hiện kiểm tra tính tương thích vật lý (kích thước và va chạm) của đồ nội thất trên không gian ở trạng thái `CONFIRMED`.
- **BR-AI-05:** Khi dịch vụ AI không khả dụng, các chức năng thương mại điện tử thông thường (xem sản phẩm, giỏ hàng, đặt hàng, thanh toán) và tạo/thiết kế phòng thủ công bằng `MANUAL_BUILDER` vẫn phải hoạt động bình thường.
- **BR-AI-06:** AI chỉ được đề xuất các sản phẩm thực tế đang tồn tại ở trạng thái `ACTIVE` trên nền tảng; cấm tự tạo sản phẩm, giá bán hoặc thông số kích thước không có thật.

## Quản lý dữ liệu và quyền riêng tư

- **BR-DATA-01:** Cấm tải lên video gốc và cấm lưu trữ file video căn phòng dưới mọi hình thức (trên máy chủ, cơ sở dữ liệu hoặc dịch vụ lưu trữ đám mây).
- **BR-DATA-02:** Hình ảnh đầu vào phục vụ quét phòng chỉ được lưu trữ tạm thời (`STORED_TEMPORARILY`) trong thời gian cần thiết để xử lý hoặc thực hiện lại tác vụ thất bại, và phải tự động xóa (`PURGED`) khi không còn cần thiết hoặc khi hết thời hạn lưu trữ.
- **BR-DATA-03:** Hệ thống chỉ lưu trữ lâu dài mô hình 3D, dữ liệu cấu trúc căn phòng và bản thiết kế của khách hàng. Không công khai hình ảnh hoặc mô hình không gian sống khi chưa được chủ sở hữu cho phép.
- **BR-DATA-04:** Chủ sở hữu (`CUSTOMER`) có quyền xóa không gian sống của mình cùng các dữ liệu liên quan (`DELETED`).

## Sản phẩm và danh mục

- **BR-CATALOG-01:** `ADMIN` quản lý danh mục và thương hiệu dùng chung toàn nền tảng; `SELLER` chỉ được tạo, sửa, ẩn/xóa sản phẩm, biến thể, hình ảnh và mô hình 3D thuộc cửa hàng của chính mình.
- **BR-CATALOG-02:** Mỗi sản phẩm quản lý theo biến thể gồm màu sắc, chất liệu, kích thước, giá bán và liên kết tới hình ảnh cùng mô hình 3D tương ứng; kích thước mô hình 3D phải tương ứng với thông số thực tế của sản phẩm.
- **BR-CATALOG-03:** Mọi người dùng (`GUEST`, `CUSTOMER`) đều có thể tìm kiếm, lọc, so sánh, sắp xếp, phân trang danh sách sản phẩm, xem chi tiết sản phẩm, mô hình 3D, thông tin cửa hàng, đánh giá sản phẩm và trải nghiệm không gian 3D mẫu.
- **BR-CATALOG-04:** `CUSTOMER` có thể thêm hoặc xóa sản phẩm trong danh sách sản phẩm yêu thích của mình.
- **BR-CATALOG-05:** `SELLER` đăng ký mở cửa hàng kèm thông tin xác minh ở trạng thái `PENDING_APPROVAL`; chỉ khi `ADMIN` duyệt sang `APPROVED` mới được đăng bán sản phẩm.
- **BR-CATALOG-06:** Sản phẩm, hình ảnh hoặc mô hình 3D do `SELLER` gửi lên ở trạng thái `PENDING_REVIEW` và phải được `ADMIN` kiểm duyệt sang `ACTIVE` trước khi hiển thị bán công khai.

## Quản lý tồn kho

- **BR-INV-01:** Tồn kho được quản lý theo từng biến thể sản phẩm; hệ thống tự động cập nhật số lượng hàng có thể bán khi phát sinh giao dịch.
- **BR-INV-02:** Không cho phép thêm vượt quá hoặc đặt mua vượt quá số lượng tồn kho khả dụng tại thời điểm tạo đơn.
- **BR-INV-03:** Khi khách hàng tạo đơn chờ thanh toán, hệ thống giữ hàng tạm thời cho các biến thể trong đơn để tránh bán trùng.
- **BR-INV-04:** Khi đơn hàng bị hủy trước khi bàn giao đơn vị vận chuyển hoặc quá thời hạn thanh toán, hệ thống tự động giải phóng số lượng tồn kho đang giữ.
- **BR-INV-05:** Đối với hàng đã giao cho đơn vị vận chuyển (`SHIPPING` trở đi), chỉ nhập lại tồn kho khi hàng thực tế được hoàn về kho của nhà bán hàng (`RETURNED`).

## Giỏ hàng và đặt hàng

```mermaid
stateDiagram-v2
  [*] --> PENDING_CONFIRMATION: CUSTOMER đặt hàng (đã tách theo SELLER)
  PENDING_CONFIRMATION --> CONFIRMED: SELLER xác nhận đơn
  PENDING_CONFIRMATION --> CANCELLED: CUSTOMER hủy / hết hạn thanh toán
  CONFIRMED --> PREPARING: SELLER chuẩn bị hàng
  CONFIRMED --> CANCELLED: CUSTOMER hoặc SELLER hủy
  PREPARING --> SHIPPING: SELLER bàn giao đơn vị vận chuyển
  PREPARING --> CANCELLED: CUSTOMER hoặc SELLER hủy
  SHIPPING --> DELIVERED: Cập nhật đã giao hàng
  SHIPPING --> DELIVERY_FAILED: Giao hàng thất bại
  DELIVERY_FAILED --> SHIPPING: Giao lại
  DELIVERY_FAILED --> RETURNED: Hàng hoàn về kho
  DELIVERED --> COMPLETED: CUSTOMER xác nhận đã nhận hàng
  DELIVERED --> RETURN_REQUESTED: CUSTOMER gửi yêu cầu đổi trả/hoàn tiền
  COMPLETED --> RETURN_REQUESTED: CUSTOMER gửi yêu cầu đổi trả/hoàn tiền
  RETURN_REQUESTED --> COMPLETED: SELLER từ chối yêu cầu hợp lệ
  RETURN_REQUESTED --> RETURNED: Hàng hoàn về kho
  RETURN_REQUESTED --> REFUNDED: Hoàn tiền không cần trả hàng
  RETURNED --> REFUNDED: Hoàn tiền sau khi nhận hàng hoàn
  CANCELLED --> REFUNDED: Hoàn tiền nếu đơn đã thanh toán
  COMPLETED --> [*]
  REFUNDED --> [*]
```

- **BR-CART-01:** `CUSTOMER` có thể thêm, xóa, cập nhật số lượng và chọn biến thể trong giỏ hàng chứa sản phẩm từ nhiều `SELLER`; không bắt buộc sử dụng AI hoặc thiết kế 3D mới được mua hàng.
- **BR-CART-02:** `CUSTOMER` có thể chọn từng sản phẩm hoặc từng nhóm sản phẩm trong giỏ hàng để đặt mua; hệ thống tính tổng tiền hàng, phí vận chuyển và giảm giá theo phần được chọn.
- **BR-CART-03:** Trước khi tạo đơn hàng, hệ thống phải kiểm tra lại giá bán hiện hành, `ProductStatus` và tồn kho khả dụng của từng biến thể; nếu có thay đổi hoặc không đủ hàng, phải báo rõ cho khách hàng trước khi xác nhận.
- **BR-ORDER-01:** Khi đặt hàng từ giỏ chứa sản phẩm của nhiều nhà bán hàng, hệ thống tự động phân tách thành từng đơn hàng độc lập theo mỗi `SELLER`.
- **BR-ORDER-02:** Tại thời điểm đặt hàng, đơn hàng phải lưu snapshot thông tin sản phẩm, biến thể, kích thước, giá bán và giảm giá; mọi chỉnh sửa sản phẩm của `SELLER` sau đó không làm thay đổi dữ liệu đơn hàng đã tạo.
- **BR-ORDER-03:** Hệ thống phải ngăn chặn tạo đơn hàng trùng lặp (chống gửi lặp yêu cầu đặt hàng).
- **BR-ORDER-04:** `CUSTOMER` chỉ được hủy đơn khi đơn chưa bàn giao cho đơn vị vận chuyển (`PENDING_CONFIRMATION`, `CONFIRMED`, `PREPARING`).
- **BR-ORDER-05:** Trong MVP, chưa tích hợp API đơn vị vận chuyển thực tế; `SELLER` cập nhật thông tin và trạng thái vận chuyển thủ công.
- **BR-ORDER-06:** Khi `CUSTOMER` gửi yêu cầu đổi trả/hoàn tiền (`ReturnRequestStatus`), `SELLER` tiếp nhận và chấp thuận hoặc từ chối xử lý theo đơn hàng thuộc cửa hàng mình.
- **BR-ORDER-07:** Phí vận chuyển trong MVP được tính theo khu vực dựa trên địa chỉ nhận hàng của khách hàng.

## Thanh toán

- **BR-PAY-01:** MVP hỗ trợ hai phương thức thuộc `PaymentMethod`: `COD` và `ONLINE_SANDBOX` (môi trường thử nghiệm, không giao dịch tiền thật, không ví điện tử nội bộ, không đối soát/giải ngân tự động).
- **BR-PAY-02:** `PaymentStatus` được quản lý độc lập với `OrderStatus`; mọi giao dịch thanh toán đều phải lưu lịch sử.
- **BR-PAY-03:** Hệ thống xử lý thông báo kết quả (callback/webhook) từ cổng thanh toán Sandbox để cập nhật thành công (`PAID`), thất bại (`FAILED`) hoặc hết hạn (`EXPIRED`).
- **BR-PAY-04:** Ngăn chặn ghi nhận giao dịch trùng lặp khi nhận thông báo lặp từ cổng thanh toán.
- **BR-PAY-05:** Thực hiện hoàn tiền toàn phần (`REFUNDED`) hoặc một phần (`PARTIALLY_REFUNDED`) khi đơn hàng đã `PAID` bị hủy hợp lệ hoặc được chấp thuận đổi trả/hoàn tiền.

## Khuyến mãi

- **BR-PROMO-01:** `SELLER` tạo mã giảm giá phạm vi `SHOP` cho cửa hàng của mình; `ADMIN` tạo chương trình giảm giá phạm vi `PLATFORM`.
- **BR-PROMO-02:** Khuyến mãi hỗ trợ `DiscountType` là `FIXED_AMOUNT` hoặc `PERCENTAGE`, kèm thời hạn hiệu lực, giá trị đơn hàng tối thiểu và giới hạn lượt sử dụng.
- **BR-PROMO-03:** Hệ thống kiểm tra đầy đủ điều kiện áp dụng mã giảm giá trước khi xác nhận đơn hàng.
- **BR-PROMO-04:** Mỗi đơn hàng được áp dụng tối đa 1 mã `SHOP` và 1 mã `PLATFORM` (không cộng dồn nhiều mã cùng phạm vi; không triển khai Flash Sale, tích điểm thành viên hoặc khuyến mãi kết hợp nhiều tầng).

## Đánh giá sản phẩm

- **BR-REVIEW-01:** Chỉ `CUSTOMER` đã có đơn hàng ở trạng thái `COMPLETED` chứa sản phẩm đó mới được phép tạo đánh giá (1 đến 5 sao, nhận xét và hình ảnh thực tế).
- **BR-REVIEW-02:** `SELLER` được phản hồi đánh giá cho sản phẩm thuộc cửa hàng mình.
- **BR-REVIEW-03:** `CUSTOMER` có thể báo cáo đánh giá vi phạm (`REPORTED`).
- **BR-REVIEW-04:** `ADMIN` có quyền kiểm duyệt để giữ hiển thị (`VISIBLE`) hoặc ẩn (`HIDDEN`) các đánh giá vi phạm.

## Spatial Commerce

- **BR-SPATIAL-01:** Mô hình nội thất 3D đặt trong không gian sống (`PENDING_CONFIRMATION` hoặc `CONFIRMED`) phải liên kết với sản phẩm và biến thể thực tế trên nền tảng, hiển thị giá bán và tình trạng tồn kho hiện hành.
- **BR-SPATIAL-02:** Bản thiết kế phân biệt nội thất theo `DesignItemOwnership`: `OWNED` (đã sở hữu) và `TO_BUY` (cần mua); hệ thống chỉ tính tổng chi phí cho các sản phẩm `TO_BUY`.
- **BR-SPATIAL-03:** Hệ thống cảnh báo trong bản thiết kế khi sản phẩm ở trạng thái `OUT_OF_STOCK`, `DISCONTINUED`, `INACTIVE` hoặc có thay đổi giá bán so với lúc đặt thử.
- **BR-SPATIAL-04:** Khi có sản phẩm không khả dụng hoặc vượt ngân sách, hệ thống đề xuất sản phẩm thay thế phù hợp với kích thước không gian và ngân sách.
- **BR-SPATIAL-05:** `CUSTOMER` có thể chuyển toàn bộ hoặc một phần sản phẩm `TO_BUY` trong bản thiết kế sang giỏ hàng để đặt mua.
- **BR-SPATIAL-06:** `CUSTOMER` có thể tạo nhiều không gian sống, lưu và so sánh nhiều phương án thiết kế trên cùng một không gian (di chuyển, xoay, thêm/xóa nội thất và đổi biến thể).

## Báo cáo và thống kê

- **BR-REPORT-01:** `SELLER` được xem thống kê doanh thu, số lượng đơn hàng, sản phẩm bán chạy và tình trạng tồn kho thuộc cửa hàng mình.
- **BR-REPORT-02:** `ADMIN` được xem thống kê số lượng người dùng, cửa hàng, sản phẩm, đơn hàng, tổng giá trị giao dịch và danh sách báo cáo vi phạm toàn nền tảng.

## Quy tắc chung

- Cô lập lỗi AI: sự cố ở pipeline đánh giá ảnh hoặc tái dựng 3D không được làm gián đoạn luồng duyệt sản phẩm, giỏ hàng, đặt hàng và thanh toán.
- Quyền riêng tư mặc định: mọi không gian sống mới tạo mặc định ở chế độ riêng tư, chỉ chủ sở hữu truy cập được.

## Chưa chốt

- Thời hạn lưu trữ tạm thời tối đa cho hình ảnh đầu vào (`STORED_TEMPORARILY`) trước khi tự động xóa.
- Thời hạn giữ tồn kho tạm thời và thời hạn thanh toán của giao dịch `ONLINE_SANDBOX` trước khi chuyển `EXPIRED`.
- Thời hạn tối đa cho phép `CUSTOMER` gửi yêu cầu đổi trả sau khi đơn hàng ở trạng thái `DELIVERED` / `COMPLETED`.
- Giới hạn số lượng khung hình, dung lượng ảnh nén tối đa và số không gian sống mỗi `CUSTOMER`.
- Xóa cứng hay ẩn mềm khi `CUSTOMER` xóa không gian sống đã có bản thiết kế từng liên kết với đơn hàng đã đặt.
