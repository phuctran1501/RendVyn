---
status: approved
updated: 2026-12-17
route: "/products/[slug]"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-09", "US-11", "US-17"]
---

# Chi tiết sản phẩm, 3D và đánh giá

- **Vị trí file:** `FE_RendVyn/src/app/(public)/products/[slug]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị đầy đủ hình ảnh, mô hình 3D sản phẩm, kích thước thực tế (`cm`), các biến thể (màu sắc, chất liệu, giá, `availableStock`), thông tin cửa hàng và danh sách đánh giá kèm phản hồi của shop để người mua thêm vào giỏ, yêu thích hoặc thử trong phòng 3D.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thư viện ảnh & Trình xem 3D SP | Chuyển đổi qua lại giữa ảnh sản phẩm và khung xem mô hình 3D (chờ ADR thư viện 3D) | `GET /api/products/:slug` | Có placeholder `surface` nếu media lỗi |
| Bộ chọn biến thể & số lượng | Chọn màu sắc, chất liệu, kích thước; cập nhật giá và `availableStock` tức thì | `GET /api/products/:slug` | Biến thể `INACTIVE` hoặc hết hàng tự khóa chọn |
| Khối thông số & đường kích thước | Hiển thị kích thước `D × R × C cm` với nét bản vẽ `accent` / `accent-strong` | `GET /api/products/:slug` | |
| Thông tin cửa hàng | Tên shop, link sang `/shops/[slug]` | `GET /api/products/:slug` | |
| Danh sách đánh giá & báo cáo/phản hồi | Xem đánh giá `VISIBLE`, `SELLER` phản hồi, người dùng đăng nhập báo cáo vi phạm | `GET /api/products/:productId/reviews`, `POST /api/reviews/:id/reply`, `POST /api/reviews/:id/report` | `SELLER` chỉ sửa phản hồi của shop mình |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Thêm vào giỏ hàng | `ShoppingCart` | Gọi `POST /api/cart/items` với biến thể & số lượng đang chọn | `disabled` + loading khi gửi hoặc hết hàng | `CUSTOMER` (khách chuyển `/login`) |
| Thử trong phòng 3D | `Box` | Dẫn sang `/rooms` chọn phòng đặt thử (P1) hoặc thông báo tính năng thuộc GĐ 2 | `disabled` nếu chưa có mô hình 3D | `CUSTOMER` (khách chuyển `/login`) |
| Yêu thích | `Heart` | Thêm/xóa khỏi wishlist (`POST /api/users/me/wishlist` hoặc `DELETE /api/users/me/wishlist/:productId`) | `disabled` khi mutation chạy | `CUSTOMER` |
| So sánh | `Scale` | Mở `/products/compare?ids=<id>` hoặc thêm vào danh sách so sánh | Không | `GUEST`+ |
| Phản hồi đánh giá (`SELLER`) | `MessageSquareReply` | Gửi hoặc sửa phản hồi của chủ shop (`POST /api/reviews/:id/reply`) | `disabled` + loading khi gửi | `SELLER` (chủ shop sản phẩm) |
| Báo cáo đánh giá vi phạm | `Flag` | Mở hộp thoại nhập lý do báo cáo (`POST /api/reviews/:id/report`) | `disabled` + loading khi gửi | Đã đăng nhập (`CUSTOMER`, `SELLER`) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại báo cáo đánh giá / form phản hồi | `fade` |
| Phản hồi khi bấm Thêm vào giỏ | `added` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 2 cột (khung ảnh vuông lớn + khối chọn biến thể/giá) và 3 khung đánh giá mẫu.
- **Rỗng:** Ở mục đánh giá khi chưa có đánh giá nào, hiển thị *"Sản phẩm này chưa có đánh giá nào."* (không ẩn toàn trang).
- **Lỗi:** Nếu `404` hiển thị trang không tìm thấy sản phẩm kèm nút `Về danh sách sản phẩm`; lỗi khác hiển thị thông báo BE + nút `Thử lại`.
- **Không đủ quyền:** Nếu chủ shop tự bấm `Thêm vào giỏ hàng`, Backend trả `403` và hiển thị thông báo không được tự mua sản phẩm của shop mình (`BR-ORDER-12`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Số lượng đặt thêm vào giỏ | Số nguyên `1 <= qty <= availableStock` | Quá tồn kho nhận `409` hiển thị số lượng khả dụng còn lại |
| Nội dung phản hồi / báo cáo đánh giá | Bắt buộc, `5`–`500` ký tự | Lỗi inline dưới ô nhập nếu rỗng hoặc quá ngắn |
| Biến thể ngừng bán / sản phẩm bị khóa | Shop `SUSPENDED` hoặc SP không `ACTIVE` | Hiển thị `404` / nhãn ngừng kinh doanh, khóa nút thêm giỏ |

## Responsive

- **320px / 375px:** Ảnh trên, thông tin dưới (1 cột). Hai nút `Thêm vào giỏ` và `Thử trong phòng` nằm trong **thanh hành động cố định ngay trên thanh điều hướng dưới**, không che nhau và chừa `padding-bottom` cho nội dung cuối trang.
- **768px (`md`):** 2 cột cân đối hoặc xếp dọc linh hoạt, padding `24px`.
- **1280px (`xl`):** Bố cục 2 cột rộng (`1280px`), khu đánh giá đặt bên dưới.

## Tiêu chí nghiệm thu

- [ ] Mở trang chi tiết khi là `GUEST` thấy đầy đủ biến thể, giá `VND`, kích thước `cm`, mô hình 3D và chỉ đánh giá `VISIBLE`.
- [ ] Thêm vào giỏ vượt quá `availableStock` nhận `409` và hiện thông báo tồn kho còn lại.
- [ ] `SELLER` khác không thấy nút phản hồi trên sản phẩm không phải của shop mình; gửi API trái phép bị BE chặn `403`.
- [ ] Trên `375px`, thanh hành động cố định nằm khít phía trên thanh điều hướng dưới, không che nội dung cuối trang.
