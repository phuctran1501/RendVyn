---
status: approved
updated: 2026-12-17
route: "/cart"
roles: ["CUSTOMER"]
stories: ["US-11"]
---

# Giỏ hàng đa nhà bán hàng

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/cart/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách hàng (`CUSTOMER`) xem các sản phẩm được gom theo từng cửa hàng (`SELLER`), chỉnh số lượng, đổi biến thể, chọn từng sản phẩm hoặc từng nhóm cửa hàng và chuyển sang bước đặt hàng `/checkout`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách sản phẩm gom theo cửa hàng | Hiển thị tên shop, checkbox chọn cả shop hoặc từng món, ảnh, biến thể, giá `VND`, `availableStock` hiện hành | `GET /api/cart` | Đánh dấu cảnh báo nếu món hết hàng/đổi giá |
| Bộ chỉnh số lượng & biến thể | Tăng/giảm số lượng hoặc chọn lại biến thể khác cùng sản phẩm | `PATCH /api/cart/items/:id` | Chặn vượt quá `availableStock` |
| Xóa sản phẩm khỏi giỏ | Xóa một dòng hàng kèm xác nhận nếu cần | `DELETE /api/cart/items/:id` | Cập nhật tức thì tổng tiền tạm tính |
| Khối tóm tắt đơn tạm tính | Hiển thị tổng số món đã chọn, tạm tính `VND` và nút đặt hàng | — | Truyền danh sách `cartItemIds` sang `/checkout` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Chọn tất cả / Chọn theo shop | `CheckSquare` | Bật/tắt chọn nhóm sản phẩm để thanh toán (`BR-CART-02`) | `disabled` với món hết hàng/ngừng bán | `CUSTOMER` (chủ sở hữu) |
| Tăng / giảm số lượng | `Plus` / `Minus` | Gọi `PATCH /api/cart/items/:id` cập nhật số lượng | `disabled` khi đạt `1` / `availableStock` hoặc đang mutate | `CUSTOMER` (chủ sở hữu) |
| Xóa khỏi giỏ | `Trash2` | Gọi `DELETE /api/cart/items/:id` | `disabled` + loading khi đang xóa | `CUSTOMER` (chủ sở hữu) |
| Tiếp tục đặt hàng | `ArrowRight` | Kiểm tra có ít nhất 1 món hợp lệ được chọn, chuyển tới `/checkout` | `disabled` khi chưa chọn món nào hoặc có món lỗi chưa bỏ chọn | `CUSTOMER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Xóa dòng hàng / mở chọn biến thể | `fade` |
| Thanh tóm tắt cố định trên mobile | `slide-panel` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 2 nhóm shop kèm 2–3 dòng sản phẩm nền `surface`.
- **Rỗng:** Hiển thị icon `ShoppingBag` (24px), câu *"Giỏ hàng của bạn hiện đang trống."* và nút `Khám phá sản phẩm ngay` dẫn tới `/products`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/cart`; tài khoản không có quyền `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Số lượng `> availableStock` | `409 Conflict` từ BE | *"Số lượng vượt tồn kho khả dụng (còn X sản phẩm)."* |
| Món trong giỏ vừa đổi trạng thái `INACTIVE`/`DISCONTINUED` | Kiểm tra từ `GET /api/cart` | Khóa chọn thanh toán và hiện nhãn *"Ngừng bán / Hết hàng"* |

## Responsive

- **320px / 375px:** Các nhóm shop xếp 1 cột, khối tóm tắt đặt cố định ngay trên thanh điều hướng dưới (padding gọn, không che sản phẩm cuối).
- **768px / 1280px:** Bố cục 2 cột trong container `1280px` (danh sách món bên trái, khối tóm tắt bám cuộn bên phải).

## Tiêu chí nghiệm thu

- [ ] Giỏ hàng gom đúng nhóm theo từng `SELLER` và cho phép chọn một phần sản phẩm để sang `/checkout` (`US-11`).
- [ ] Cập nhật số lượng vượt `availableStock` nhận `409` và hiển thị số lượng còn lại.
- [ ] Khi dịch vụ AI ngừng hoạt động, giỏ hàng và đặt mua vẫn hoạt động bình thường (`BR-AI-05`).
