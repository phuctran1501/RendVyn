---
status: approved
updated: 2026-12-17
route: "/checkout/result"
roles: ["CUSTOMER"]
stories: ["US-13"]
---

# Kết quả thanh toán và đối chiếu Stripe

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/checkout/result/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị kết quả sau khi hoàn tất đặt hàng `COD` hoặc sau khi quay về từ Stripe Checkout, hỗ trợ đối chiếu chủ động trạng thái thanh toán khi webhook tới chậm và cho phép thanh toán lại nếu giao dịch `PENDING`/`FAILED`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ kết quả giao dịch | Hiển thị mã giao dịch, `PaymentStatus` (`PAID`/`PENDING`/`FAILED`/`EXPIRED`), tổng tiền `VND`, danh sách đơn con đã tạo | `GET /api/payments/me/:transactionId` | Đọc `transactionId` từ URL query |
| Đối chiếu tự động khi webhook chậm | Khi vừa quay về từ Stripe mà trạng thái vẫn `PENDING`, gọi sync chủ động | `POST /api/payments/me/:transactionId/sync` | Idempotent |
| Nút thanh toán lại Stripe | Khởi tạo lại phiên Stripe khi giao dịch chưa hết hạn (`PENDING`/`FAILED`) | `POST /api/payments/stripe/session` | Khóa nút khi đã `PAID` hoặc `EXPIRED` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Kiểm tra lại trạng thái thanh toán | `RefreshCw` | Gọi `POST /api/payments/me/:transactionId/sync` để đối chiếu Stripe | `disabled` + loading khi đang đồng bộ | `CUSTOMER` (chủ sở hữu) |
| Thanh toán lại qua Stripe | `CreditCard` | Gọi `POST /api/payments/stripe/session` và chuyển tới Stripe URL | `disabled` + loading khi gọi API hoặc đã `PAID`/`EXPIRED` | `CUSTOMER` (chủ sở hữu) |
| Xem đơn hàng của tôi | `Package` | Điều hướng tới `/account/orders` | Không | `CUSTOMER` |
| Tiếp tục mua sắm | `ShoppingBag` | Điều hướng về `/` | Không | `CUSTOMER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển đổi trạng thái thẻ kết quả | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton thẻ kết quả thanh toán căn giữa.
- **Rỗng:** Nếu thiếu `transactionId` trên URL, hiển thị *"Không tìm thấy thông tin giao dịch thanh toán."* kèm nút `Xem đơn hàng của tôi` (`/account/orders`).
- **Lỗi:** Hiển thị thông báo lỗi từ Backend kèm nút `Thử lại`.
- **Không đủ quyền:** Truy cập `transactionId` của người khác trả `403` và chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Giao dịch `PAID` | `PaymentStatus === PAID` | Huy hiệu `success`: *"Thanh toán thành công, cửa hàng đã nhận được đơn của bạn."* |
| Giao dịch `EXPIRED` | Quá hạn `30 phút` | Huy hiệu `danger`: *"Giao dịch đã hết hạn thanh toán, đơn hàng đã được hủy và hoàn trả tồn kho."* |
| Giao dịch `FAILED` | Thanh toán thất bại | Cho phép bấm `Thanh toán lại qua Stripe` khi đơn chưa hết hạn |

## Responsive

- **320px / 375px:** Thẻ kết quả căn giữa 1 cột padding `16px`, **ẩn thanh điều hướng dưới**, các nút xếp dọc rộng 100% cao `>= 44px`.
- **768px / 1280px:** Thẻ tối đa `640px` căn giữa trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Quay về từ Stripe Checkout gọi `GET /api/payments/me/:transactionId` (và `sync` nếu cần) hiển thị đúng `PAID` cùng danh sách đơn con (`US-13`).
- [ ] Giao dịch quá hạn `EXPIRED` hiển thị đúng trạng thái hết hạn và ẩn nút thanh toán lại.
- [ ] Không hiển thị thanh điều hướng dưới trên mobile tại `/checkout/result`.
