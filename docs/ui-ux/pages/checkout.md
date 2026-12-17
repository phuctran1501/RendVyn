---
status: approved
updated: 2026-12-17
route: "/checkout"
roles: ["CUSTOMER"]
stories: ["US-12", "US-13"]
---

# Đặt hàng và thanh toán

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/checkout/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách hàng chọn hoặc tạo địa chỉ nhận hàng, xem phí vận chuyển theo khu vực cho từng cửa hàng, áp dụng tối đa `1` mã `SHOP`/cửa hàng và `1` mã `PLATFORM`, chọn `COD` hoặc `ONLINE_SANDBOX` (Stripe Test Mode) và gửi yêu cầu đặt hàng tách đơn an toàn chống trùng lặp.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Khối địa chỉ nhận hàng | Chọn từ sổ địa chỉ hoặc mở modal thêm địa chỉ mới | `GET /api/users/me/addresses`, `POST /api/users/me/addresses` | Địa chỉ 2 cấp Việt Nam (`districtName` không bắt buộc) |
| Danh sách nhóm đơn dự kiến theo shop | Hiển thị từng shop sẽ tách thành 1 đơn riêng, tính phí ship theo khu vực | `POST /api/orders/shipping-fee/preview` | Phí ship tính riêng từng đơn con |
| Khối mã giảm giá | Chọn/nhập tối đa 1 mã `SHOP` mỗi shop + 1 mã `PLATFORM` và tính thử | `GET /api/promotions/available`, `POST /api/promotions/preview` | Hiển thị số tiền giảm từng đơn |
| Phương thức thanh toán & Tóm tắt | Chọn `COD` hoặc `ONLINE_SANDBOX` (`>= 15.000 VND`), gửi kèm `idempotencyKey` | `POST /api/orders/checkout`, `POST /api/payments/stripe/session` | Online chuyển thẳng Stripe Checkout URL |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Chọn / Thêm địa chỉ mới | `MapPin` | Mở modal chọn hoặc tạo nhanh địa chỉ nhận hàng | `disabled` khi đang lưu địa chỉ | `CUSTOMER` |
| Áp dụng mã giảm giá | `Ticket` | Gọi `POST /api/promotions/preview` kiểm tra điều kiện và cập nhật tổng tiền | `disabled` + loading khi kiểm tra mã | `CUSTOMER` |
| Xác nhận đặt hàng | `CreditCard` | Hộp thoại xác nhận ngắn (hoặc bấm 1 lần giữ `idempotencyKey`), gọi `POST /api/orders/checkout`; nếu `ONLINE_SANDBOX` gọi tiếp `POST /api/payments/stripe/session` | `disabled` + loading ngay khi bấm để chống đúp (`BR-ORDER-03`) | `CUSTOMER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Modal chọn địa chỉ / chọn mã giảm giá | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 2 cột (địa chỉ + sản phẩm tách đơn trái, bảng tính tổng tiền phải).
- **Rỗng:** Nếu vào thẳng `/checkout` mà chưa chọn sản phẩm từ giỏ, hiển thị *"Chưa có sản phẩm nào được chọn để thanh toán."* kèm nút `Quay lại giỏ hàng`.
- **Lỗi:** Lỗi tồn kho hoặc giá vừa thay đổi (`409`), mã giảm giá sai/trùng 2 mã shop (`400`), trùng khóa chống lặp (`409`) hiển thị rõ từ BE kèm nút `Quay lại giỏ hàng` hoặc `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/checkout`; `SELLER` tự mua hàng shop mình nhận `403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Địa chỉ nhận hàng | Bắt buộc chọn 1 địa chỉ hợp lệ | *"Vui lòng chọn hoặc thêm địa chỉ nhận hàng."* |
| Áp dụng 2 mã `SHOP` cùng 1 shop | BE trả `400` | *"Mỗi cửa hàng chỉ được áp dụng tối đa 1 mã giảm giá."* |
| Giá/tồn kho thay đổi trước lúc chốt | BE trả `409` (`BR-CART-03`) | Hiển thị danh sách món thay đổi để khách xác nhận lại ở `/cart` |
| Thanh toán `ONLINE_SANDBOX` `< 15.000 VND` | BE trả `400` | *"Đơn thanh toán trực tuyến cần tối thiểu 15.000đ, vui lòng chọn COD."* |
| Quay lại / F5 trang giữa chừng | Dùng lại `idempotencyKey` đang lưu trong session client | Không tạo đơn hàng trùng lặp (`BR-ORDER-03`) |

## Responsive

- **320px / 375px:** 1 cột xếp dọc (Địa chỉ → Nhóm đơn theo shop → Mã giảm giá → Thanh toán → Tóm tắt), **ẩn thanh điều hướng dưới** để tránh phân tâm, nút `Xác nhận đặt hàng` rộng 100% cao `>= 44px`.
- **768px / 1280px:** Bố cục 2 cột trong container `1280px`, tóm tắt và nút đặt hàng bám bên phải.

## Tiêu chí nghiệm thu

- [ ] Chọn món từ 2 shop, áp 2 mã `SHOP` (mỗi shop 1 mã) + 1 mã `PLATFORM` và đặt hàng tạo thành công 2 đơn con độc lập (`US-12`).
- [ ] Thử áp 2 mã `SHOP` cho cùng 1 shop bị chặn với mã lỗi `400` và thông báo rõ.
- [ ] Gửi lặp cùng `idempotencyKey` bị BE từ chối với mã `409`, không tạo thêm đơn.
- [ ] Trên `375px`, thanh điều hướng dưới được ẩn hoàn toàn.
