---
status: approved
updated: 2026-12-17
---

# Enum và trạng thái

Nguồn chuẩn cho giá trị trạng thái, loại dữ liệu cố định và loại thông báo. Backend, Frontend, tài liệu API và test dùng đúng tên ở đây. Luồng chuyển trạng thái và điều kiện nằm ở [business-rules.md](business-rules.md).

## Quy ước đặt tên

Dùng **tiếng Anh** viết `HOA_CÓ_GẠCH_DƯỚI`, ví dụ `PENDING_CONFIRMATION`.

## Enum tài khoản và người dùng

### UserStatus

| Giá trị  | Ý nghĩa | Chuyển sang |
| -------- | ------- | ----------- |
| `ACTIVE` | Tài khoản đang hoạt động bình thường | `LOCKED` |
| `LOCKED` | Tài khoản bị khóa bởi `ADMIN`, không thể đăng nhập hoặc thao tác | `ACTIVE` |

## Enum không gian sống và tái dựng 3D

### RoomCreationMethod

| Giá trị          | Ý nghĩa | Chuyển sang |
| ---------------- | ------- | ----------- |
| `MANUAL_BUILDER` | Tạo căn phòng thủ công bằng cách nhập kích thước và bố trí cấu trúc | |
| `IMAGE_UPLOAD`   | Tạo căn phòng bằng cách tải lên nhiều hình ảnh chụp từ các góc độ khác nhau | |
| `GUIDED_SCAN`    | Tạo căn phòng bằng cách quét camera có hướng dẫn để thu thập khung hình cần thiết | |

### RoomSpaceStatus

| Giá trị                | Ý nghĩa | Chuyển sang |
| ---------------------- | ------- | ----------- |
| `DRAFT`                | Không gian sống vừa được khởi tạo, chưa bắt đầu thu thập dữ liệu hoặc chưa hoàn tất nhập thủ công | `CAPTURING`, `CONFIRMED`, `DELETED` |
| `CAPTURING`            | Đang thu thập khung hình qua Guided Room Scan hoặc tải lên qua Image Upload | `PROCESSING`, `NEEDS_MORE_INPUT`, `DRAFT`, `DELETED` |
| `PROCESSING`           | Hệ thống đang xử lý khung hình và tái dựng mô hình 3D | `PENDING_CONFIRMATION`, `NEEDS_MORE_INPUT`, `FAILED`, `DELETED` |
| `NEEDS_MORE_INPUT`     | Hình ảnh chưa đủ chất lượng hoặc chưa đủ góc nhìn, cần thu thập bổ sung | `CAPTURING`, `DRAFT`, `DELETED` |
| `PENDING_CONFIRMATION` | Mô hình 3D đã tái dựng xong, chờ khách hàng xác nhận/bổ sung kích thước tham chiếu, cấu trúc và bố cục | `CONFIRMED`, `CAPTURING`, `DELETED` |
| `CONFIRMED`            | Khách hàng đã xác nhận kích thước và cấu trúc không gian; đủ điều kiện lưu thiết kế và kiểm tra tương thích vật lý | `PENDING_CONFIRMATION`, `DELETED` |
| `FAILED`               | Quá trình tái dựng thất bại; cho phép thử lại, quét lại hoặc chuyển sang phương thức thủ công | `PROCESSING`, `CAPTURING`, `DRAFT`, `DELETED` |
| `DELETED`              | Không gian sống và dữ liệu liên quan đã bị xóa theo yêu cầu chủ sở hữu | |

### ScanImageStatus

| Giá trị              | Ý nghĩa | Chuyển sang |
| -------------------- | ------- | ----------- |
| `CAPTURED`           | Khung hình được thu thập trong phiên quét hoặc tải lên | `REJECTED_QUALITY`, `STORED_TEMPORARILY` |
| `REJECTED_QUALITY`   | Khung hình bị loại do mờ, thiếu sáng, trùng lặp hoặc không đủ thông tin | |
| `STORED_TEMPORARILY` | Khung hình đạt yêu cầu, được lưu tạm thời để tái dựng hoặc thử lại khi tác vụ thất bại | `PURGED` |
| `PURGED`             | Hình ảnh đầu vào đã được xóa sau khi hoàn tất xử lý hoặc hết thời hạn lưu trữ | |

### DesignItemOwnership

| Giá trị  | Ý nghĩa | Chuyển sang |
| -------- | ------- | ----------- |
| `OWNED`  | Nội thất khách hàng đã sở hữu (khối hình đại diện theo kích thước để kiểm tra va chạm, không tính vào tiền mua) | |
| `TO_BUY` | Nội thất liên kết với sản phẩm/biến thể thật đang bán, khách hàng dự định mua trong bản thiết kế | |

## Enum thương mại điện tử

### ShopApprovalStatus

| Giá trị            | Ý nghĩa | Chuyển sang |
| ------------------ | ------- | ----------- |
| `PENDING_APPROVAL` | Cửa hàng mới đăng ký, chờ quản trị viên duyệt | `APPROVED`, `REJECTED` |
| `APPROVED`         | Đã được duyệt, được phép đăng bán sản phẩm | `SUSPENDED` |
| `REJECTED`         | Bị từ chối đăng ký cửa hàng | `PENDING_APPROVAL` |
| `SUSPENDED`        | Cửa hàng đang hoạt động bị `ADMIN` tạm khóa do vi phạm (ẩn sản phẩm mới, đơn cũ vẫn xử lý) | `APPROVED` |

### ProductStatus

Tình trạng hết hàng được suy ra động từ tổng tồn kho khả dụng của các biến thể (`ProductVariantStatus = ACTIVE`), không lưu vào trạng thái sản phẩm.

| Giá trị          | Ý nghĩa | Chuyển sang |
| ---------------- | ------- | ----------- |
| `PENDING_REVIEW` | Sản phẩm mới tạo hoặc vừa sửa hình ảnh, mô hình 3D, kích thước; chờ `ADMIN` kiểm duyệt | `ACTIVE`, `REJECTED` |
| `ACTIVE`         | Đã duyệt, đang kinh doanh và hiển thị cho người mua | `INACTIVE`, `PENDING_REVIEW`, `DISCONTINUED` |
| `REJECTED`       | Không đạt kiểm duyệt của `ADMIN`, chờ `SELLER` chỉnh sửa gửi duyệt lại | `PENDING_REVIEW` |
| `INACTIVE`       | Sản phẩm đang tạm ẩn bởi nhà bán hàng hoặc quản trị viên | `ACTIVE`, `PENDING_REVIEW`, `DISCONTINUED` |
| `DISCONTINUED`   | Sản phẩm đã ngừng kinh doanh | |

### ProductVariantStatus

| Giá trị    | Ý nghĩa | Chuyển sang |
| ---------- | ------- | ----------- |
| `ACTIVE`   | Biến thể đang mở bán và tính vào tồn kho khả dụng | `INACTIVE` |
| `INACTIVE` | Biến thể tạm ngừng bán hoặc bị ẩn bởi `SELLER` | `ACTIVE` |

### PaymentMethod

| Giá trị          | Ý nghĩa | Chuyển sang |
| ---------------- | ------- | ----------- |
| `COD`            | Thanh toán khi nhận hàng (tạo 1 giao dịch riêng cho từng đơn con) | |
| `ONLINE_SANDBOX` | Thanh toán trực tuyến qua cổng Sandbox (tạo 1 giao dịch chung cho cả lượt checkout) | |

### PaymentStatus

Quản lý độc lập với `OrderStatus`; mọi trạng thái hoàn tiền chỉ nằm tại đây.

| Giá trị              | Ý nghĩa | Chuyển sang |
| -------------------- | ------- | ----------- |
| `PENDING`            | Chờ thanh toán (hoặc chờ thu tiền khi giao hàng với `COD`) | `PAID`, `FAILED`, `EXPIRED`, `CANCELLED` |
| `PAID`               | Giao dịch thanh toán thành công | `PARTIALLY_REFUNDED`, `REFUNDED` |
| `FAILED`             | Giao dịch thanh toán thất bại | `PENDING`, `CANCELLED` |
| `EXPIRED`            | Quá thời hạn thanh toán | |
| `CANCELLED`          | Đơn hàng đã bị hủy trước khi thu tiền (`COD` chưa giao hoặc đơn online hủy trước thanh toán) | |
| `PARTIALLY_REFUNDED` | Đã hoàn tiền một phần (hủy/trả một đơn con hoặc một số món trong giao dịch chung) | `REFUNDED` |
| `REFUNDED`           | Đã hoàn tiền toàn phần | |

### RefundStatus

Quản lý trạng thái từng yêu cầu/giao dịch hoàn tiền (`RefundRecord`), bảo đảm chỉ chốt hoàn tất sau khi cổng thanh toán hoặc chuyển khoản thủ công xác nhận.

| Giá trị     | Ý nghĩa | Chuyển sang |
| ----------- | ------- | ----------- |
| `PENDING`   | Đã ghi nhận lệnh hoàn tiền, đang chờ Stripe xử lý hoặc chờ hoàn tiền thủ công cho đơn `COD` | `SUCCEEDED`, `FAILED` |
| `SUCCEEDED` | Hoàn tiền thành công (Stripe xác nhận hoặc `SELLER`/`ADMIN` xác nhận kèm minh chứng cho `COD`) | |
| `FAILED`    | Hoàn tiền qua Stripe thất bại, cho phép `ADMIN` hoặc hệ thống thử lại | `PENDING`, `SUCCEEDED` |

### RefundMethod

| Giá trị                | Ý nghĩa | Chuyển sang |
| ---------------------- | ------- | ----------- |
| `STRIPE`               | Hoàn tiền trực tuyến tự động qua Stripe Test Mode (cho đơn `ONLINE_SANDBOX`) | |
| `MANUAL_BANK_TRANSFER` | Chuyển khoản thủ công ngoài hệ thống kèm ảnh minh chứng (cho đơn `COD` đã `PAID`) | |

### OrderStatus

Chỉ quản lý tiến độ giao nhận của từng đơn hàng thuộc một `SELLER`; yêu cầu trả hàng từng món quản lý ở `ReturnRequestStatus`, hoàn tiền quản lý ở `PaymentStatus`.

| Giá trị                | Ý nghĩa | Chuyển sang |
| ---------------------- | ------- | ----------- |
| `PENDING_CONFIRMATION` | Đơn hàng mới tạo (đơn `ONLINE_SANDBOX` chỉ hiện cho `SELLER` sau khi `PAID`), chờ xác nhận | `CONFIRMED`, `CANCELLED` |
| `CONFIRMED`            | Nhà bán hàng đã tiếp nhận và xác nhận đơn | `PREPARING`, `CANCELLED` |
| `PREPARING`            | Nhà bán hàng đang chuẩn bị sản phẩm (chưa bàn giao đơn vị vận chuyển) | `SHIPPING`, `CANCELLED` |
| `SHIPPING`             | Đã bàn giao đơn vị vận chuyển, đang giao hàng | `DELIVERED`, `DELIVERY_FAILED` |
| `DELIVERED`            | Đã giao hàng tới khách hàng; chờ xác nhận, tự động chuyển `COMPLETED` sau `N` ngày hoặc mở `ReturnRequest` | `COMPLETED` |
| `COMPLETED`            | Khách hàng đã xác nhận nhận hàng hoặc hết thời hạn tự động hoàn thành | |
| `CANCELLED`            | Đơn hàng bị hủy trước khi bàn giao đơn vị vận chuyển hoặc do hết hạn thanh toán | |
| `DELIVERY_FAILED`      | Giao hàng thất bại | `SHIPPING`, `RETURNED_TO_SELLER` |
| `RETURNED_TO_SELLER`   | Hàng giao thất bại không giao lại được và đã thực tế hoàn về kho cửa hàng | |

### ReturnRequestStatus

Quản lý yêu cầu trả hàng và hoàn tiền theo từng món hàng trong đơn `DELIVERED` (MVP không hỗ trợ đổi sang sản phẩm/biến thể khác).

| Giá trị         | Ý nghĩa | Chuyển sang |
| --------------- | ------- | ----------- |
| `PENDING`       | Khách hàng đã gửi yêu cầu trả hàng/hoàn tiền, chờ nhà bán hàng xử lý | `APPROVED`, `REJECTED` |
| `APPROVED`      | Nhà bán hàng chấp thuận yêu cầu trả hàng/hoàn tiền | `ITEM_RETURNED`, `COMPLETED` |
| `REJECTED`      | Nhà bán hàng từ chối yêu cầu (khách hàng có thể mở tranh chấp `DisputeStatus` trong hạn `K` ngày) | |
| `ITEM_RETURNED` | Hàng trả lại đã thực tế về tới kho của nhà bán hàng | `COMPLETED` |
| `COMPLETED`     | Đã hoàn tất trả hàng và cập nhật hoàn tiền tương ứng trong `PaymentStatus` | |

### DiscountType

| Giá trị        | Ý nghĩa | Chuyển sang |
| -------------- | ------- | ----------- |
| `FIXED_AMOUNT` | Giảm theo số tiền cố định | |
| `PERCENTAGE`   | Giảm theo tỷ lệ phần trăm | |

### PromotionScope

| Giá trị    | Ý nghĩa | Chuyển sang |
| ---------- | ------- | ----------- |
| `SHOP`     | Mã giảm giá do `SELLER` tạo, áp dụng cho cửa hàng của mình | |
| `PLATFORM` | Chương trình giảm giá toàn nền tảng do `ADMIN` tạo | |

### ReviewModerationStatus

| Giá trị    | Ý nghĩa | Chuyển sang |
| ---------- | ------- | ----------- |
| `VISIBLE`  | Đánh giá hiển thị công khai | `REPORTED`, `HIDDEN` |
| `REPORTED` | Đánh giá bị người dùng đã đăng nhập báo cáo vi phạm, chờ quản trị viên kiểm duyệt | `VISIBLE`, `HIDDEN` |
| `HIDDEN`   | Đánh giá bị quản trị viên ẩn do vi phạm | `VISIBLE` |

### DisputeStatus

| Giá trị        | Ý nghĩa | Chuyển sang |
| -------------- | ------- | ----------- |
| `OPEN`         | Khiếu nại/tranh chấp mới phát sinh giữa `CUSTOMER` và `SELLER` (sau khi yêu cầu trả hàng bị `REJECTED` hoặc không đồng thuận) | `UNDER_REVIEW`, `CLOSED` |
| `UNDER_REVIEW` | Quản trị viên đang tiếp nhận xem xét và hỗ trợ giải quyết | `RESOLVED`, `CLOSED` |
| `RESOLVED`     | Quản trị viên đã ra quyết định cuối (chấp thuận hoàn tiền cho khách hoặc giữ quyết định của `SELLER`) | `CLOSED` |
| `CLOSED`       | Hồ sơ tranh chấp đã đóng | |

## Loại thông báo

### Phân biệt 3 kênh thông báo và phản hồi

| Tiêu chí | Toast / UI tức thời (FE) | Badge đếm trên Dashboard | Thông báo trên chuông (`NotificationType`) |
| --- | --- | --- | --- |
| **Lưu trữ & trạng thái** | Chỉ hiển thị tạm thời hoặc theo trạng thái màn hình hiện tại, **không lưu CSDL thông báo** | Đếm trực tiếp từ bản ghi nghiệp vụ theo trạng thái, **không tạo bản ghi chuông** | Lưu trong CSDL, có trạng thái đã đọc/chưa đọc, thời gian và liên kết đối tượng; đẩy realtime qua Socket.IO |
| **Thuộc `NotificationType`?** | Không | Không | Có (12 mã liệt kê bên dưới) |
| **Khi nào dùng** | Thao tác người dùng vừa bấm; hướng dẫn quét camera; cập nhật tiến trình tái dựng phòng 3D | Danh sách chờ duyệt tần suất cao của `ADMIN` (`PENDING_REVIEW`, `REPORTED`) | Sự kiện bất đồng bộ quan trọng từ hệ thống hoặc vai trò khác tác động mà người nhận cần theo dõi lại |
| **Ví dụ điển hình** | *Đã thêm vào giỏ hàng*, *Đặt hàng thành công*, *Đã lưu địa chỉ*, thiếu góc quét camera, tiến trình tái dựng phòng 3D | Số sản phẩm chờ duyệt và số đánh giá bị báo cáo trên sidebar Admin | *Hồ sơ mở cửa hàng bị `ADMIN` từ chối* (`SHOP_APPROVAL_UPDATED`), *Đơn hàng đổi trạng thái* (`ORDER_STATUS_CHANGED`), *Đơn mới* (`NEW_ORDER_FOR_SELLER`) |

> **Quy tắc chống spam chuông:**
> - Các thao tác do chính người dùng vừa thực hiện (thêm vào giỏ hàng, đặt hàng thành công, lưu địa chỉ...) và tiến trình tái dựng phòng 3D không tạo bản ghi trong chuông; riêng tiến trình tái dựng phòng cập nhật qua trạng thái `RoomSpaceStatus` kèm Socket.IO/Toast khi đang mở ứng dụng.
> - Với `ORDER_CANCELLED`, chỉ tạo thông báo trên chuông cho **bên còn lại** (khách hủy → gửi `SELLER`; shop/hệ thống hủy → gửi `CUSTOMER`), không gửi lại cho chính người vừa bấm hủy.

### Danh sách `NotificationType` (Thông báo trên chuông)

| Mã loại                    | Khi nào tạo | Người nhận |
| -------------------------- | ----------- | ---------- |
| `NEW_ORDER_FOR_SELLER`     | Có đơn hàng mới hợp lệ cho cửa hàng (với đơn online là sau khi `PAID`) | `SELLER` |
| `PAYMENT_SUCCEEDED`        | Thanh toán trực tuyến thành công (`PAID`) | `CUSTOMER` |
| `PAYMENT_FAILED`           | Thanh toán trực tuyến thất bại (`FAILED`) hoặc hết hạn (`EXPIRED`) | `CUSTOMER` |
| `ORDER_STATUS_CHANGED`     | Trạng thái đơn hàng thay đổi trong luồng xử lý giao nhận | `CUSTOMER` |
| `ORDER_CANCELLED`          | Đơn hàng bị hủy (`CANCELLED`) — chỉ gửi cho bên còn lại (không gửi cho bên tự hủy) | `CUSTOMER` hoặc `SELLER` |
| `RETURN_REQUEST_CREATED`   | Khách hàng tạo yêu cầu trả hàng/hoàn tiền mới cho sản phẩm trong đơn | `SELLER` |
| `RETURN_REFUND_PROCESSED`  | Có kết quả xử lý yêu cầu trả hàng hoặc hoàn tiền | `CUSTOMER` |
| `SHOP_PENDING_APPROVAL`    | Có hồ sơ đăng ký cửa hàng mới chờ duyệt (`PENDING_APPROVAL`) | `ADMIN` |
| `SHOP_APPROVAL_UPDATED`    | `ADMIN` duyệt (`APPROVED`), từ chối (`REJECTED`) hoặc tạm khóa (`SUSPENDED`) cửa hàng | `SELLER` |
| `PRODUCT_APPROVAL_UPDATED` | `ADMIN` duyệt (`ACTIVE`) hoặc từ chối (`REJECTED`) sản phẩm/mô hình 3D | `SELLER` |
| `DISPUTE_OPENED`           | Có khiếu nại/tranh chấp mới được mở (`OPEN`) | `ADMIN`, `SELLER` |
| `DISPUTE_UPDATED`          | Có cập nhật trạng thái xử lý tranh chấp từ `ADMIN` | `CUSTOMER`, `SELLER` |

## Chưa chốt

_Chưa có._
