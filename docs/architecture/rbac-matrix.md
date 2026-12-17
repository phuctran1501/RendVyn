---
status: approved
updated: 2026-12-17
---

# Vai trò và phân quyền

Nguồn chuẩn cho vai trò, quyền chức năng và quyền trên từng nhóm tài nguyên. Quy tắc nghiệp vụ chi tiết nằm ở [business-rules.md](../business/business-rules.md).

## 1. Vai trò

Một tài khoản `CUSTOMER` có thể đồng thời trở thành `SELLER` sau khi đăng ký mở cửa hàng và được `ADMIN` phê duyệt; các vai trò không nhất thiết loại trừ lẫn nhau.

| Mã vai trò | Tên hiển thị | Mô tả | Cách có tài khoản |
| ---------- | ------------ | ----- | ----------------- |
| `GUEST`    | Khách        | Chưa đăng nhập; xem sản phẩm, so sánh sản phẩm, xem mô hình 3D, đánh giá và trải nghiệm không gian 3D mẫu | Không cần tài khoản |
| `CUSTOMER` | Khách hàng   | Quản lý hồ sơ, nhiều không gian sống 3D và phương án thiết kế, dùng AI hỗ trợ thiết kế/tìm sản phẩm bằng ảnh, đặt thử nội thất, mua sắm, theo dõi/hủy/trả hàng và đánh giá sản phẩm | Tự đăng ký tài khoản `CUSTOMER` |
| `SELLER`   | Nhà bán hàng | Quản lý cửa hàng, sản phẩm, biến thể, mô hình 3D, tồn kho, mã giảm giá, xử lý đơn hàng/giao hàng/trả hàng và xem báo cáo của cửa hàng mình | Đăng ký mở cửa hàng kèm thông tin xác minh rồi chờ `ADMIN` duyệt (`APPROVED`) |
| `ADMIN`    | Quản trị viên| Quản lý người dùng, duyệt cửa hàng, kiểm duyệt sản phẩm/mô hình 3D, quản lý danh mục/thương hiệu, khuyến mãi nền tảng, giải quyết tranh chấp, quản lý chính sách và xem thống kê | _Chưa chốt: tạo bằng seed hay cấp quyền_ |

## 2. Quyền chức năng

_Chưa chốt (chưa chia nhiều cấp quyền trong vai trò `ADMIN` hoặc `SELLER`)._

## 3. Ma trận quyền trên tài nguyên

Ký hiệu: `C` tạo, `R` xem, `U` sửa, `D` xóa hoặc ẩn, `-` không có quyền, `*` có điều kiện.

| Nhóm tài nguyên | `GUEST` | `CUSTOMER` | `SELLER` | `ADMIN` | Ràng buộc |
| --------------- | :-----: | :--------: | :------: | :-----: | --------- |
| Không gian sống 3D và phương án thiết kế | `-` | `CRUD*` | `-` | `-` | `CUSTOMER` tạo nhiều không gian sống và lưu/so sánh nhiều phương án thiết kế của mình; luôn riêng tư trong MVP |
| Không gian 3D mẫu | `R` | `R` | `R` | `CRUD` | Không gian 3D mẫu công khai để người dùng trải nghiệm; do `ADMIN` quản lý |
| Hình ảnh đầu vào quét phòng (tạm thời) | `-` | `C, D*` | `-` | `-` | Chỉ chủ sở hữu được tải/gửi khung hình vào không gian của mình và yêu cầu xóa; không công khai; tự động xóa sau xử lý |
| Danh mục và thương hiệu nền tảng | `R` | `R` | `R` | `CRUD` | Chỉ `ADMIN` quản lý danh mục và thương hiệu dùng chung toàn hệ thống |
| Cửa hàng, sản phẩm, biến thể, mô hình 3D và tồn kho | `R` | `R` | `CRUD*` | `RU*` | `SELLER` đăng bán và quản lý dữ liệu cửa hàng mình sau khi được duyệt (`APPROVED`); sản phẩm mới hoặc sửa ảnh/mô hình 3D/kích thước cần `ADMIN` kiểm duyệt trước khi `ACTIVE`; `ADMIN` duyệt/tạm khóa `SUSPENDED` (ẩn SP cửa hàng vi phạm, đơn cũ vẫn xử lý tiếp) |
| Danh sách yêu thích và địa chỉ nhận hàng | `-` | `CRUD*` | `-` | `-` | Chỉ thuộc và thao tác bởi chính `CUSTOMER` sở hữu |
| Giỏ hàng | `-` | `CRUD*` | `-` | `-` | `CUSTOMER` chỉ thao tác trên giỏ hàng của chính mình |
| Đơn hàng (đã tách theo nhà bán hàng) | `-` | `CRU*` | `RU*` | `R` | `CUSTOMER` tạo, xem, hủy trước khi bàn giao vận chuyển, xác nhận đã nhận; `SELLER` chỉ xem đơn thuộc cửa hàng mình (đơn `ONLINE_SANDBOX` chỉ hiển thị sau khi `PAID`) |
| Giao dịch thanh toán và yêu cầu trả hàng/hoàn tiền | `-` | `CR*` | `RU*` | `R` | `CUSTOMER` thanh toán và tạo yêu cầu trả hàng/hoàn tiền từng món cho đơn `DELIVERED` của mình; `SELLER` xử lý yêu cầu trả hàng/hoàn tiền của cửa hàng mình |
| Mã giảm giá và chương trình khuyến mãi | `R*` | `R*` | `CRUD*` | `CRUD*` | `SELLER` chỉ quản lý mã giảm giá cấp cửa hàng (`SHOP`); `ADMIN` quản lý khuyến mãi toàn nền tảng (`PLATFORM`) |
| Đánh giá sản phẩm, phản hồi và báo cáo vi phạm | `R*` | `CR*` | `R, C*` | `RU*` | Chỉ `CUSTOMER` có đơn `COMPLETED` mới tạo đánh giá; `SELLER` chỉ tạo/sửa phản hồi của mình (không sửa đánh giá của khách); mọi người dùng đã đăng nhập (`CUSTOMER`, `SELLER`) đều có thể báo cáo đánh giá vi phạm; `ADMIN` kiểm duyệt ẩn/hiện |
| Thông báo | `-` | `RU*` | `RU*` | `RU*` | Mỗi người dùng chỉ xem và đánh dấu đã đọc thông báo của chính mình |
| Báo cáo và thống kê | `-` | `-` | `R*` | `R` | `SELLER` chỉ xem số liệu của cửa hàng mình; `ADMIN` xem số liệu toàn nền tảng |
| Tài khoản người dùng và chính sách nền tảng | `-` | `RU*` | `RU*` | `CRUD*` | `CUSTOMER`/`SELLER` xem và sửa hồ sơ của mình; `ADMIN` quản lý tài khoản (khóa/mở khóa `UserStatus`) và chính sách nền tảng |
| Khiếu nại và tranh chấp | `-` | `CR*` | `RU*` | `RU*` | `CUSTOMER` mở tranh chấp khi `SELLER` từ chối yêu cầu trả hàng hoặc không đồng thuận; `SELLER` phản hồi theo đơn của mình; `ADMIN` xử lý theo `DisputeStatus` |

## 4. Quy tắc sở hữu

- Một tài khoản có đồng thời vai trò `CUSTOMER` và `SELLER` vẫn phải tuân thủ kiểm tra quyền sở hữu tách biệt theo từng nhóm tài nguyên.

- **Dữ liệu cá nhân của `CUSTOMER`:** Không gian sống 3D, hình ảnh đầu vào quét phòng, bản thiết kế nội thất, danh sách yêu thích, địa chỉ nhận hàng, giỏ hàng, đơn hàng (phía người mua) và đánh giá thuộc quyền sở hữu của `CUSTOMER` tạo ra bản ghi đó.
- **Dữ liệu kinh doanh của `SELLER`:** Cửa hàng, sản phẩm, biến thể, hình ảnh, mô hình 3D gắn sản phẩm, tồn kho, mã giảm giá cấp cửa hàng, đơn hàng thuộc cửa hàng và báo cáo doanh thu thuộc quyền sở hữu của `SELLER` sở hữu cửa hàng đó.
- Không công khai hình ảnh hoặc mô hình không gian sống của `CUSTOMER` trong MVP; chỉ chủ sở hữu truy cập được.
- Các tài liệu riêng tư (hồ sơ xác minh cửa hàng, bằng chứng trả hàng/tranh chấp, minh chứng chuyển khoản hoàn tiền `COD`) lưu trong kho riêng tư (`PrivateFile`); chỉ chủ sở hữu, bên liên quan đơn hàng và `ADMIN` được truy cập qua Signed URL ngắn hạn sau khi Backend kiểm tra quyền.
- Mọi yêu cầu xem, sửa, xóa tài nguyên không thuộc quyền sở hữu phải bị chặn ở Backend với mã `403`.

## 5. Nguyên tắc thực thi

- Mọi kiểm tra quyền thực hiện ở Backend, cả vai trò lẫn quyền chức năng lẫn quyền sở hữu. Ẩn nút ở Frontend chỉ để giao diện gọn, không phải bảo mật.
- Chưa đăng nhập trả `401`, đã đăng nhập nhưng không đủ quyền trả `403`.
- Dữ liệu nhạy cảm không trả về cho người không có quyền, kể cả khi Frontend không hiển thị.

## Chưa chốt

- Cách tạo tài khoản `ADMIN` (seed sẵn hay được cấp quyền).
- Có chia nhỏ quyền chức năng trong nội bộ `ADMIN` hoặc `SELLER` không.
