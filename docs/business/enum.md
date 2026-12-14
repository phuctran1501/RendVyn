---
status: draft
updated: 2026-12-14
---

# Enum và trạng thái

Nguồn chuẩn cho giá trị trạng thái, loại dữ liệu cố định và loại thông báo. Backend, Frontend, tài liệu API và test dùng đúng tên ở đây. Luồng chuyển trạng thái và điều kiện nằm ở [business-rules.md](business-rules.md).

## Quy ước đặt tên

Dùng **tiếng Anh** viết `HOA_CÓ_GẠCH_DƯỚI`, ví dụ `PENDING_CONFIRMATION`.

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
| `DRAFT`                | Không gian sống vừa được khởi tạo, chưa bắt đầu thu thập dữ liệu hoặc chưa hoàn tất nhập thủ công | `CAPTURING`, `PROCESSING`, `CONFIRMED`, `DELETED` |
| `CAPTURING`            | Đang thu thập khung hình qua Guided Room Scan hoặc tải lên qua Image Upload | `PROCESSING`, `NEEDS_MORE_INPUT`, `DRAFT`, `DELETED` |
| `PROCESSING`           | Hệ thống đang xử lý khung hình và tái dựng mô hình 3D | `PENDING_CONFIRMATION`, `NEEDS_MORE_INPUT`, `FAILED`, `DELETED` |
| `NEEDS_MORE_INPUT`     | Hình ảnh chưa đủ chất lượng, chưa đủ góc nhìn hoặc cần thu thập bổ sung | `CAPTURING`, `PROCESSING`, `DRAFT`, `DELETED` |
| `PENDING_CONFIRMATION` | Mô hình 3D đã tái dựng xong, chờ khách hàng xác nhận hoặc điều chỉnh kích thước, cấu trúc, bố cục | `CONFIRMED`, `CAPTURING`, `DELETED` |
| `CONFIRMED`            | Khách hàng đã xác nhận kích thước và cấu trúc không gian; đủ điều kiện lưu thiết kế và kiểm tra tương thích vật lý | `PENDING_CONFIRMATION`, `DELETED` |
| `FAILED`               | Quá trình tái dựng thất bại; cho phép thử lại hoặc chuyển sang phương thức thủ công | `PROCESSING`, `CAPTURING`, `DRAFT`, `DELETED` |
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
| `OWNED`  | Nội thất khách hàng đã sở hữu (chỉ đặt trong bố cục tham chiếu, không tính vào tiền mua) | `TO_BUY` |
| `TO_BUY` | Nội thất thuộc danh mục sản phẩm đang bán, khách hàng dự định mua trong bản thiết kế | `OWNED` |

## Enum thương mại điện tử

### ShopApprovalStatus

| Giá trị            | Ý nghĩa | Chuyển sang |
| ------------------ | ------- | ----------- |
| `PENDING_APPROVAL` | Cửa hàng mới đăng ký, chờ quản trị viên duyệt | `APPROVED`, `REJECTED` |
| `APPROVED`         | Đã được duyệt, được phép đăng bán sản phẩm | |
| `REJECTED`         | Bị từ chối đăng ký cửa hàng | `PENDING_APPROVAL` |

### ProductStatus

| Giá trị          | Ý nghĩa | Chuyển sang |
| ---------------- | ------- | ----------- |
| `PENDING_REVIEW` | Sản phẩm/hình ảnh/mô hình 3D mới tạo hoặc vừa chỉnh sửa, chờ `ADMIN` kiểm duyệt | `ACTIVE`, `REJECTED` |
| `ACTIVE`         | Đã duyệt, đang kinh doanh và hiển thị cho người mua | `INACTIVE`, `OUT_OF_STOCK`, `PENDING_REVIEW`, `DISCONTINUED` |
| `REJECTED`       | Không đạt kiểm duyệt của `ADMIN`, chờ `SELLER` chỉnh sửa gửi duyệt lại | `PENDING_REVIEW` |
| `INACTIVE`       | Sản phẩm đang tạm ẩn bởi nhà bán hàng hoặc quản trị viên | `ACTIVE`, `DISCONTINUED` |
| `OUT_OF_STOCK`   | Tất cả biến thể đều hết tồn kho khả dụng | `ACTIVE`, `DISCONTINUED` |
| `DISCONTINUED`   | Sản phẩm đã ngừng kinh doanh | |

### PaymentMethod

| Giá trị          | Ý nghĩa | Chuyển sang |
| ---------------- | ------- | ----------- |
| `COD`            | Thanh toán khi nhận hàng | |
| `ONLINE_SANDBOX` | Thanh toán trực tuyến qua cổng thanh toán ở môi trường thử nghiệm (Sandbox) | |

### PaymentStatus

| Giá trị              | Ý nghĩa | Chuyển sang |
| -------------------- | ------- | ----------- |
| `PENDING`            | Chờ thanh toán (hoặc chờ thu tiền với `COD`) | `PAID`, `FAILED`, `EXPIRED` |
| `PAID`               | Giao dịch thanh toán thành công | `PARTIALLY_REFUNDED`, `REFUNDED` |
| `FAILED`             | Giao dịch thanh toán thất bại | `PENDING` |
| `EXPIRED`            | Quá thời hạn thanh toán | |
| `PARTIALLY_REFUNDED` | Đã hoàn tiền một phần | `REFUNDED` |
| `REFUNDED`           | Đã hoàn tiền toàn phần | |

### OrderStatus

| Giá trị                | Ý nghĩa | Chuyển sang |
| ---------------------- | ------- | ----------- |
| `PENDING_CONFIRMATION` | Đơn hàng mới tạo, chờ nhà bán hàng xác nhận | `CONFIRMED`, `CANCELLED` |
| `CONFIRMED`            | Nhà bán hàng đã tiếp nhận và xác nhận đơn | `PREPARING`, `CANCELLED` |
| `PREPARING`            | Nhà bán hàng đang chuẩn bị sản phẩm (chưa bàn giao đơn vị vận chuyển) | `SHIPPING`, `CANCELLED` |
| `SHIPPING`             | Đã bàn giao đơn vị vận chuyển, đang giao hàng | `DELIVERED`, `DELIVERY_FAILED` |
| `DELIVERED`            | Đã giao hàng tới khách hàng, chờ xác nhận hoàn thành | `COMPLETED`, `RETURN_REQUESTED` |
| `COMPLETED`            | Khách hàng đã xác nhận nhận hàng hoặc đơn hoàn thành giao dịch | `RETURN_REQUESTED` |
| `CANCELLED`            | Đơn hàng bị hủy trước khi bàn giao đơn vị vận chuyển hoặc do hết hạn thanh toán | |
| `DELIVERY_FAILED`      | Giao hàng thất bại | `SHIPPING`, `RETURNED` |
| `RETURN_REQUESTED`     | Khách hàng đã gửi yêu cầu đổi trả hoặc hoàn tiền | `RETURNED`, `COMPLETED`, `REFUNDED` |
| `RETURNED`             | Hàng đã thực tế hoàn về kho của nhà bán hàng | `REFUNDED` |
| `REFUNDED`             | Đã hoàn tiền cho đơn hàng bị hủy đã thanh toán hoặc đổi trả hợp lệ | |

### ReturnRequestStatus

| Giá trị         | Ý nghĩa | Chuyển sang |
| --------------- | ------- | ----------- |
| `PENDING`       | Khách hàng đã gửi yêu cầu đổi trả/hoàn tiền, chờ nhà bán hàng xử lý | `APPROVED`, `REJECTED` |
| `APPROVED`      | Nhà bán hàng chấp thuận yêu cầu đổi trả/hoàn tiền | `ITEM_RETURNED`, `COMPLETED` |
| `REJECTED`      | Nhà bán hàng từ chối yêu cầu | |
| `ITEM_RETURNED` | Hàng hoàn trả đã về tới nhà bán hàng | `COMPLETED` |
| `COMPLETED`     | Đã hoàn tất đổi trả và/hoàn tiền tương ứng | |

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
| `REPORTED` | Đánh giá bị khách hàng báo cáo vi phạm, chờ quản trị viên kiểm duyệt | `VISIBLE`, `HIDDEN` |
| `HIDDEN`   | Đánh giá bị quản trị viên ẩn do vi phạm | `VISIBLE` |

### DisputeStatus

| Giá trị        | Ý nghĩa | Chuyển sang |
| -------------- | ------- | ----------- |
| `OPEN`         | Khiếu nại/tranh chấp mới phát sinh giữa `CUSTOMER` và `SELLER` | `UNDER_REVIEW`, `CLOSED` |
| `UNDER_REVIEW` | Quản trị viên đang tiếp nhận xem xét và hỗ trợ giải quyết | `RESOLVED`, `CLOSED` |
| `RESOLVED`     | Tranh chấp đã có phương án giải quyết từ quản trị viên | `CLOSED` |
| `CLOSED`       | Hồ sơ tranh chấp đã đóng | |

## Loại thông báo

| Mã loại                         | Khi nào tạo | Người nhận |
| ------------------------------- | ----------- | ---------- |
| `ROOM_RECONSTRUCTION_COMPLETED` | Hệ thống tái dựng xong mô hình 3D và chuyển sang `PENDING_CONFIRMATION` | `CUSTOMER` (chủ sở hữu không gian) |
| `ROOM_RECONSTRUCTION_FAILED`    | Quá trình tái dựng thất bại và chuyển sang `FAILED` | `CUSTOMER` (chủ sở hữu không gian) |
| `ROOM_SCAN_INCOMPLETE`          | Hệ thống phát hiện khu vực chưa quét đủ hoặc thiếu thông tin góc nhìn | `CUSTOMER` (chủ sở hữu không gian) |
| `ORDER_PLACED`                  | Khách hàng đặt hàng thành công | `CUSTOMER` |
| `NEW_ORDER_FOR_SELLER`          | Có đơn hàng mới được tạo hoặc phân tách cho cửa hàng | `SELLER` |
| `PAYMENT_SUCCEEDED`             | Thanh toán trực tuyến thành công (`PAID`) | `CUSTOMER` |
| `PAYMENT_FAILED`                | Thanh toán trực tuyến thất bại (`FAILED`) hoặc hết hạn (`EXPIRED`) | `CUSTOMER` |
| `ORDER_STATUS_CHANGED`          | Trạng thái đơn hàng thay đổi trong luồng xử lý giao nhận | `CUSTOMER` |
| `ORDER_CANCELLED`               | Đơn hàng bị hủy (`CANCELLED`) | `CUSTOMER`, `SELLER` |
| `RETURN_REFUND_PROCESSED`       | Có kết quả xử lý yêu cầu đổi trả hoặc hoàn tiền | `CUSTOMER` |
| `SHOP_APPROVAL_UPDATED`         | `ADMIN` duyệt (`APPROVED`) hoặc từ chối (`REJECTED`) đăng ký cửa hàng | `SELLER` |
| `PRODUCT_APPROVAL_UPDATED`      | `ADMIN` duyệt (`ACTIVE`) hoặc từ chối (`REJECTED`) sản phẩm/mô hình 3D | `SELLER` |
| `DISPUTE_UPDATED`               | Có cập nhật trạng thái xử lý tranh chấp từ `ADMIN` | `CUSTOMER`, `SELLER` |

## Chưa chốt

_Chưa có._
