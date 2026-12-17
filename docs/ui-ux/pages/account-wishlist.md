---
status: approved
updated: 2026-12-17
route: "/account/wishlist"
roles: ["CUSTOMER"]
stories: ["US-09"]
---

# Danh sách sản phẩm yêu thích

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/wishlist/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị toàn bộ sản phẩm khách hàng (`CUSTOMER`) đã lưu yêu thích, theo dõi tình trạng giá/tồn kho hiện tại để mở nhanh trang chi tiết hoặc bỏ khỏi danh sách.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Lưới thẻ sản phẩm yêu thích | Hiển thị ảnh, tên `line-clamp-2`, giá `VND`, kích thước `cm`, trạng thái còn hàng/hết hàng | `GET /api/users/me/wishlist` | Nhấn thẻ mở `/products/[slug]` |
| Hành động bỏ thích / chuyển xem | Xóa khỏi wishlist hoặc mở trang chi tiết chọn biến thể vào giỏ | `DELETE /api/users/me/wishlist/:productId` | Phân trang `data.items` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Bỏ khỏi yêu thích | `HeartOff` | Gọi `DELETE /api/users/me/wishlist/:productId` và cập nhật lại danh sách | `disabled` + loading khi đang xóa | `CUSTOMER` (chủ sở hữu) |
| Xem sản phẩm | `ExternalLink` | Chuyển tới `/products/[slug]` | Không | `CUSTOMER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Thẻ sản phẩm khi hover | `lift` |
| Xóa thẻ khỏi danh sách | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton lưới 4 thẻ sản phẩm nền `surface`.
- **Rỗng:** Hiển thị icon `Heart` (24px), câu *"Bạn chưa lưu sản phẩm yêu thích nào."* và nút `Khám phá sản phẩm` dẫn tới `/products`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/wishlist`; thiếu vai trò `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Sản phẩm trong wishlist bị shop ẩn hoặc `SUSPENDED` | Trạng thái không còn `ACTIVE` | Hiển thị nhãn *"Sản phẩm tạm ngừng bán"* và nút `Bỏ lưu` |

## Responsive

- **320px / 375px:** Lưới 2 cột (1 cột ở `320px` nếu tên/giá bị vỡ), có thanh điều hướng dưới 5 mục.
- **768px (`md`) / 1280px (`xl`):** Lưới 3 cột trong vùng nội dung tài khoản (`1280px`).

## Tiêu chí nghiệm thu

- [ ] Thêm sản phẩm ở `/products` hoặc `/products/[slug]` thì sản phẩm xuất hiện đúng trong `/account/wishlist` (`US-09`).
- [ ] Bấm `Bỏ khỏi yêu thích` gọi `DELETE /api/users/me/wishlist/:productId` và xóa khỏi danh sách.
- [ ] Chưa đăng nhập mở `/account/wishlist` chuyển về `/login`.
