---
status: approved
updated: 2026-12-17
route: "/account/orders/[id]"
roles: ["CUSTOMER"]
stories: ["US-13", "US-14", "US-17"]
---

# Chi tiết đơn hàng, đánh giá và trả hàng

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/orders/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị đầy đủ snapshot sản phẩm, giá, `allocatedDiscount`, phí vận chuyển, địa chỉ giao, thông tin vận đơn, trạng thái thanh toán của 1 đơn hàng thuộc khách hàng; cho phép hủy đơn (trước `SHIPPING`), thanh toán lại Stripe, xác nhận nhận hàng (`DELIVERED → COMPLETED`), gửi yêu cầu trả hàng từng món (`DELIVERED`) hoặc viết đánh giá sản phẩm (`COMPLETED`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Tiến trình & thông tin đơn hàng | Huy hiệu `OrderStatus`, `PaymentStatus`, mã vận đơn thủ công của shop, địa chỉ nhận, bảng tiền hàng/ship/giảm giá | `GET /api/orders/me/:id`, `GET /api/payments/me/:transactionId` | Dùng snapshot tại thời điểm đặt (`BR-ORDER-02`) |
| Danh sách dòng sản phẩm (`OrderItem`) | Hiển thị ảnh, biến thể, số lượng, đơn giá, `allocatedDiscount`, nút trả từng món hoặc viết đánh giá | `POST /api/returns`, `POST /api/reviews`, `POST /api/storage/public-images`, `POST /api/storage/private-files` | Bằng chứng trả hàng dùng `private-files`; ảnh đánh giá dùng `public-images` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Hủy đơn hàng | `XCircle` | Hộp thoại xác nhận kèm lý do hủy, gọi `POST /api/orders/me/:id/cancel` | Chỉ hiện ở `PENDING_CONFIRMATION`/`CONFIRMED`/`PREPARING`; `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| Thanh toán qua Stripe | `CreditCard` | Gọi `POST /api/payments/stripe/session` chuyển sang Stripe Checkout | Chỉ hiện khi `ONLINE_SANDBOX` & `PaymentStatus` là `PENDING`/`FAILED`; `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| Đã nhận được hàng | `CheckCircle2` | Hộp thoại xác nhận rồi gọi `POST /api/orders/me/:id/confirm-delivery` | Chỉ hiện khi `DELIVERED` & không có `ReturnRequest` mở; `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| Yêu cầu trả hàng / hoàn tiền | `RotateCcw` | Mở modal chọn lý do + ảnh bằng chứng riêng tư (`PrivateFile`), gọi `POST /api/returns` | Chỉ hiện từng món khi `DELIVERED`; `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| Đánh giá sản phẩm | `Star` | Mở modal chấm `1–5` sao, viết nhận xét + tải ảnh công khai, gọi `POST /api/reviews` | Chỉ hiện từng món khi `COMPLETED` (chưa đánh giá); `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại hủy đơn / trả hàng / viết đánh giá | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton khối trạng thái đơn, khối địa chỉ/thanh toán và 2 dòng sản phẩm nền `surface`.
- **Rỗng:** Không áp dụng (trang chi tiết).
- **Lỗi:** Nếu `404` hiển thị *"Không tìm thấy đơn hàng."* kèm nút về `/account/orders`; lỗi khác hiện thông báo BE + `Thử lại`.
- **Không đủ quyền:** Truy cập `orderId` của người khác nhận `403` từ BE và chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Hủy đơn khi đã `SHIPPING` trở đi | BE trả `409` | *"Đơn hàng đã bàn giao vận chuyển, không thể hủy trực tiếp."* (`US-14`) |
| Bằng chứng trả hàng (`PrivateFile`) | Tối đa `5` ảnh, `<= 5 MB/ảnh` | Quá dung lượng/sai định dạng báo lỗi trước khi upload |
| Đánh giá khi đơn chưa `COMPLETED` | BE trả `403` | *"Chỉ có thể đánh giá sau khi đơn hàng hoàn thành."* (`BR-REVIEW-01`) |
| Số sao đánh giá | Số nguyên `1` đến `5` | *"Vui lòng chọn số sao từ 1 đến 5."* |

## Responsive

- **320px / 375px:** Các khối thông tin xếp 1 cột, nút hành động xếp dọc cao `>= 44px`, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Bố cục 2 cột (chi tiết món hàng trái + địa chỉ/tóm tắt tiền/thanh toán phải) trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Hủy đơn ở trạng thái `PREPARING` chuyển sang `CANCELLED` và giải phóng `reservedStock`; bấm hủy ở `SHIPPING` bị chặn `409` (`US-14`).
- [ ] Gửi yêu cầu trả hàng từng món khi `DELIVERED` tạo `ReturnRequest` ở trạng thái `PENDING` và tạm dừng đếm tự động hoàn thành.
- [ ] Chỉ khi đơn ở `COMPLETED` mới gửi được đánh giá 1–5 sao kèm ảnh (`US-17`).
- [ ] Xem đơn của người dùng khác bị BE chặn `403`.
