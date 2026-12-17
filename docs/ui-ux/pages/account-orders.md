---
status: approved
updated: 2026-12-17
route: "/account/orders"
roles: ["CUSTOMER"]
stories: ["US-14"]
---

# Danh sách đơn hàng của tôi

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/orders/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Giúp khách hàng theo dõi tất cả đơn hàng đã tách theo từng nhà bán hàng, lọc theo `OrderStatus` và mở chi tiết từng đơn để thanh toán lại, hủy đơn, xác nhận nhận hàng hoặc trả hàng.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh tab trạng thái `OrderStatus` | Lọc tất cả, `PENDING_CONFIRMATION`, `CONFIRMED`, `PREPARING`, `SHIPPING`, `DELIVERED`, `COMPLETED`, `CANCELLED`, `DELIVERY_FAILED` | `GET /api/orders/me` | Phân trang `data.items` |
| Danh sách thẻ đơn hàng | Hiển thị mã đơn, tên shop, danh sách món tóm tắt, tổng tiền `VND`, huy hiệu `OrderStatus` & `PaymentStatus`, ngày đặt (`UTC+7`) | `GET /api/orders/me` | Huy hiệu theo bảng mục 3 `DESIGN_SYSTEM.md` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xem chi tiết đơn | `Eye` | Điều hướng tới `/account/orders/[id]` | Không | `CUSTOMER` (chủ sở hữu) |
| Lọc theo trạng thái | `Filter` | Gọi `GET /api/orders/me?status=...` | `disabled` khi đang tải | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển tab trạng thái | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 4 thẻ đơn hàng nền `surface`.
- **Rỗng:** Hiển thị icon `Package` (24px), câu *"Bạn chưa có đơn hàng nào trong trạng thái này."* và nút `Mua sắm ngay` dẫn tới `/products`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/orders`; thiếu vai trò `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Đơn `ONLINE_SANDBOX` đang `PaymentStatus = PENDING` | Chưa quá hạn 30 phút | Hiện huy hiệu `warning` *"Chờ thanh toán"* kèm nút sang trang chi tiết để thanh toán |

## Responsive

- **320px / 375px:** Tab trạng thái cuộn ngang gọn trong thanh tab, danh sách đơn 1 cột, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Bố cục sidebar tài khoản trái + danh sách đơn phải trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Mở `/account/orders` sau khi đặt hàng tách 2 shop thấy đúng 2 đơn hàng độc lập với trạng thái và tổng tiền riêng (`US-12`, `US-14`).
- [ ] Lọc theo tab `OrderStatus` gọi đúng API với query trạng thái và cập nhật danh sách.
