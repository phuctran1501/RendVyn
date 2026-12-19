---
status: approved
updated: 2026-12-19
---

# Đặc tả API

Nguồn chuẩn cho mọi endpoint REST (và sự kiện Realtime) của RENDVYN. Quy ước chung ở [api-conventions.md](api-conventions.md), giá trị enum ở [enum.md](../business/enum.md), quyền ở [rbac-matrix.md](../architecture/rbac-matrix.md).

**Endpoint chưa có trong file này thì chưa tính là xong.** Chi tiết Request Body, Query, Response JSON và Bảng mã lỗi của toàn bộ 19 module đã được tách theo từng module tại thư mục [modules/](modules/) để coder FE và BE triển khai trực tiếp mà không xung đột merge.

## Mục lục

### Module nghiệp vụ
1. [auth](#auth)
2. [users](#users)
3. [shops](#shops)
4. [catalog](#catalog)
5. [cart](#cart)
6. [promotions](#promotions)
7. [orders](#orders)
8. [payments](#payments)
9. [returns](#returns)
10. [disputes](#disputes)
11. [reviews](#reviews)
12. [reports](#reports)
13. [rooms](#rooms)

### Module phụ trợ / hạ tầng
14. [notifications](#notifications)
15. [realtime](#realtime)
16. [storage](#storage)
17. [mail](#mail)
18. [ai](#ai)
19. [scheduler](#scheduler)
20. [health](#health)

---

### `auth`

*(Khung endpoint cho `US-06`, `BR-AUTH-03` — chi tiết contract: [modules/auth.md](modules/auth.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Đăng ký tài khoản `CUSTOMER` và gửi OTP xác minh email | Công khai (`GUEST`) |
| `POST` | `/api/auth/verify-email` | Xác minh email bằng mã OTP | Công khai (`GUEST`) |
| `POST` | `/api/auth/resend-otp` | Gửi lại mã OTP xác minh hoặc khôi phục mật khẩu | Công khai (`GUEST`) |
| `POST` | `/api/auth/login` | Đăng nhập bằng email/mật khẩu, trả Access Token trong body, Refresh Token qua cookie `httpOnly` | Công khai (`GUEST`) |
| `POST` | `/api/auth/refresh` | Làm mới Access Token và xoay vòng Refresh Token | Công khai (có cookie Refresh Token hợp lệ) |
| `POST` | `/api/auth/logout` | Đăng xuất, thu hồi Refresh Token và ngắt Socket.IO | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |
| `POST` | `/api/auth/forgot-password` | Yêu cầu gửi OTP đặt lại mật khẩu | Công khai (`GUEST`) |
| `POST` | `/api/auth/reset-password` | Đặt lại mật khẩu bằng OTP hợp lệ | Công khai (`GUEST`) |

### `users`

*(Khung endpoint cho `US-06`, `US-09`, `US-12`, `BR-AUTH-01`, `BR-AUTH-03`, `BR-ORDER-03`, `BR-CATALOG-03` — chi tiết contract: [modules/users.md](modules/users.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/users/me` | Xem hồ sơ và danh sách vai trò của bản thân | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |
| `PATCH` | `/api/users/me` | Cập nhật thông tin cá nhân | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |
| `GET` | `/api/users/me/addresses` | Danh sách địa chỉ nhận hàng | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/users/me/addresses` | Thêm địa chỉ nhận hàng | `CUSTOMER` (chủ sở hữu) |
| `PATCH` | `/api/users/me/addresses/:id` | Sửa địa chỉ hoặc đặt làm mặc định | `CUSTOMER` (chủ sở hữu) |
| `DELETE` | `/api/users/me/addresses/:id` | Xóa địa chỉ nhận hàng | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/users/me/wishlist` | Danh sách sản phẩm yêu thích | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/users/me/wishlist` | Thêm sản phẩm vào yêu thích | `CUSTOMER` (chủ sở hữu) |
| `DELETE` | `/api/users/me/wishlist/:productId` | Bỏ sản phẩm khỏi yêu thích | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/admin/users` | Danh sách tài khoản người dùng toàn nền tảng | `ADMIN` |
| `PATCH` | `/api/admin/users/:id/status` | Khóa (`LOCKED`) hoặc mở khóa (`ACTIVE`) tài khoản | `ADMIN` |

### `shops`

*(Khung endpoint cho `US-07`, `BR-AUTH-01`, `BR-CATALOG-04`, `BR-CATALOG-05` — chi tiết contract: [modules/shops.md](modules/shops.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/shops/:slug` | Xem trang công khai cửa hàng đang `APPROVED` | Công khai (`GUEST`+) |
| `POST` | `/api/shops/apply` | `CUSTOMER` gửi hồ sơ đăng ký mở cửa hàng kèm thông tin xác minh | `CUSTOMER` |
| `GET` | `/api/shops/me` | Xem thông tin và trạng thái duyệt cửa hàng của mình | `CUSTOMER`/`SELLER` (chủ sở hữu) |
| `PATCH` | `/api/shops/me` | Cập nhật thông tin cửa hàng hoặc nộp lại hồ sơ sau khi `REJECTED` | `CUSTOMER`/`SELLER` (chủ sở hữu shop) |
| `GET` | `/api/admin/shops` | Danh sách cửa hàng kèm bộ lọc `ShopApprovalStatus` | `ADMIN` |
| `PATCH` | `/api/admin/shops/:id/review` | Duyệt (`APPROVED`), từ chối (`REJECTED`) hoặc tạm khóa (`SUSPENDED`) cửa hàng | `ADMIN` |

### `catalog`

*(Khung endpoint cho `US-08`, `US-09`, `BR-CATALOG-01`..`07`, `BR-INV-01`..`05` — chi tiết contract: [modules/catalog.md](modules/catalog.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/categories` | Danh sách danh mục sản phẩm | Công khai (`GUEST`+) |
| `POST` | `/api/admin/categories` | Tạo danh mục mới | `ADMIN` |
| `PATCH` | `/api/admin/categories/:id` | Cập nhật danh mục | `ADMIN` |
| `DELETE` | `/api/admin/categories/:id` | Ẩn/xóa danh mục chưa phát sinh quan hệ | `ADMIN` |
| `GET` | `/api/brands` | Danh sách thương hiệu | Công khai (`GUEST`+) |
| `POST` | `/api/admin/brands` | Tạo thương hiệu mới | `ADMIN` |
| `PATCH` | `/api/admin/brands/:id` | Cập nhật thương hiệu | `ADMIN` |
| `DELETE` | `/api/admin/brands/:id` | Xóa thương hiệu | `ADMIN` |
| `GET` | `/api/products` | Tìm kiếm (FTS/`pg_trgm`), lọc, sắp xếp, phân trang sản phẩm `ACTIVE` | Công khai (`GUEST`+) |
| `GET` | `/api/products/compare` | So sánh thông số, kích thước, giá của nhiều sản phẩm | Công khai (`GUEST`+) |
| `POST` | `/api/products/image-search` | Tìm kiếm sản phẩm tương đồng bằng hình ảnh qua `AiModule` *(P2/P3)* | Công khai / `CUSTOMER` |
| `GET` | `/api/products/:slug` | Chi tiết sản phẩm, biến thể, ảnh, mô hình 3D và tồn kho khả dụng | Công khai (`GUEST`+) |
| `GET` | `/api/seller/products` | Danh sách sản phẩm thuộc cửa hàng của chính `SELLER` (kèm lọc trạng thái) | `SELLER` (chủ sở hữu) |
| `GET` | `/api/seller/products/:id` | Chi tiết sản phẩm của cửa hàng (mọi trạng thái, biến thể, `totalStock`/`reservedStock`, mô hình 3D) để chỉnh sửa | `SELLER` (chủ sở hữu) |
| `POST` | `/api/seller/products` | Tạo sản phẩm mới + biến thể + media/3D (`PENDING_REVIEW`) | `SELLER` (shop `APPROVED`) |
| `PATCH` | `/api/seller/products/:id` | Sửa sản phẩm (sửa ảnh/3D/kích thước chuyển về `PENDING_REVIEW`; sửa giá/tồn kho giữ nguyên) | `SELLER` (chủ sở hữu) |
| `PATCH` | `/api/seller/products/:id/variants/:variantId` | Cập nhật biến thể, giá bán, tồn kho `totalStock` hoặc ẩn/hiện biến thể | `SELLER` (chủ sở hữu) |
| `DELETE` | `/api/seller/products/:id` | Ẩn (`INACTIVE`) hoặc ngừng bán (`DISCONTINUED`) sản phẩm | `SELLER` (chủ sở hữu) |
| `GET` | `/api/admin/products` | Danh sách sản phẩm chờ kiểm duyệt hoặc toàn sàn | `ADMIN` |
| `GET` | `/api/admin/products/:id` | Chi tiết sản phẩm, ảnh, mô hình 3D và kích thước khối bao phục vụ kiểm duyệt | `ADMIN` |
| `PATCH` | `/api/admin/products/:id/review` | Kiểm duyệt sản phẩm sang `ACTIVE` hoặc `REJECTED` | `ADMIN` |

### `cart`

*(Khung endpoint cho `US-11`, `BR-CART-01`..`03`, `BR-INV-02`, `BR-ORDER-12`, `BR-SPATIAL-05` — chi tiết contract: [modules/cart.md](modules/cart.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/cart` | Xem giỏ hàng phân nhóm theo từng `SELLER` kèm giá & `availableStock` hiện tại | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/cart/items` | Thêm biến thể sản phẩm vào giỏ hàng | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/cart/from-design` | Chuyển toàn bộ hoặc một phần sản phẩm `TO_BUY` từ thiết kế 3D vào giỏ | `CUSTOMER` (chủ sở hữu) |
| `PATCH` | `/api/cart/items/:id` | Cập nhật số lượng hoặc đổi biến thể trong giỏ | `CUSTOMER` (chủ sở hữu) |
| `DELETE` | `/api/cart/items/:id` | Xóa sản phẩm khỏi giỏ hàng | `CUSTOMER` (chủ sở hữu) |

### `promotions`

*(Khung endpoint cho `US-12`, `US-16`, `BR-PROMO-01`..`05` — chi tiết contract: [modules/promotions.md](modules/promotions.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/promotions/available` | Xem mã giảm giá đang hiệu lực để áp dụng khi checkout | `CUSTOMER` |
| `POST` | `/api/promotions/preview` | Tính thử giảm giá (`1 SHOP/shop` + `1 PLATFORM`) trước khi đặt hàng | `CUSTOMER` |
| `GET` | `/api/seller/promotions` | Danh sách mã giảm giá `SHOP` của cửa hàng mình | `SELLER` (chủ sở hữu) |
| `POST` | `/api/seller/promotions` | Tạo mã giảm giá cấp cửa hàng (`SHOP`) | `SELLER` (shop `APPROVED`) |
| `PATCH` | `/api/seller/promotions/:id` | Cập nhật hoặc bật/tắt mã giảm giá của cửa hàng mình | `SELLER` (chủ sở hữu) |
| `GET` | `/api/admin/promotions` | Danh sách chương trình khuyến mãi toàn nền tảng (`PLATFORM`) | `ADMIN` |
| `POST` | `/api/admin/promotions` | Tạo chương trình giảm giá toàn nền tảng (`PLATFORM`) | `ADMIN` |
| `PATCH` | `/api/admin/promotions/:id` | Cập nhật hoặc bật/tắt mã `PLATFORM` | `ADMIN` |

### `orders`

*(Khung endpoint cho `US-12`, `US-14`, `US-15`, `BR-ORDER-01`..`12`, `BR-INV-03`..`05` — chi tiết contract: [modules/orders.md](modules/orders.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/orders/shipping-fee/preview` | Tính thử phí vận chuyển theo từng shop dựa trên địa chỉ nhận hàng trước khi đặt | `CUSTOMER` |
| `POST` | `/api/orders/checkout` | Đặt hàng tách đơn theo `SELLER`, giữ `reservedStock`, tính phí ship theo khu vực | `CUSTOMER` |
| `GET` | `/api/orders/me` | Danh sách đơn hàng của khách hàng | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/orders/me/:id` | Chi tiết đơn hàng của khách hàng | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/orders/me/:id/cancel` | Khách hủy đơn khi chưa `SHIPPING` (nhả `reservedStock`) | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/orders/me/:id/confirm-delivery` | Khách xác nhận đã nhận hàng (`DELIVERED → COMPLETED`) | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/seller/orders` | Danh sách đơn hàng của shop (ẩn đơn `ONLINE_SANDBOX` chưa `PAID`) | `SELLER` (chủ sở hữu) |
| `GET` | `/api/seller/orders/:id` | Chi tiết đơn hàng của cửa hàng (snapshot sản phẩm, địa chỉ, vận đơn, trả hàng) | `SELLER` (chủ sở hữu) |
| `PATCH` | `/api/seller/orders/:id/status` | Cập nhật tiến độ (`CONFIRMED`, `PREPARING`, `SHIPPING`, `DELIVERED`, `DELIVERY_FAILED`, `RETURNED_TO_SELLER`, hoặc hủy/từ chối trước `SHIPPING`) kèm mã vận đơn thủ công | `SELLER` (chủ sở hữu) |
| `GET` | `/api/admin/orders` | Theo dõi toàn bộ đơn hàng trên nền tảng | `ADMIN` |
| `GET` | `/api/admin/shipping-rates` | Danh sách mức phí vận chuyển theo khu vực (`ShippingZoneRate`) | `ADMIN` |
| `PATCH` | `/api/admin/shipping-rates/:id` | Cập nhật mức phí vận chuyển theo khu vực | `ADMIN` |

### `payments`

*(Khung endpoint cho `US-13`, `BR-PAY-01`..`06`, `BR-INV-04` — chi tiết contract: [modules/payments.md](modules/payments.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/payments/stripe/session` | Khởi tạo hoặc retry phiên thanh toán Stripe Test Mode cho giao dịch `PENDING`/`FAILED` (idempotent) | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/payments/webhook/stripe` | Nhận webhook từ Stripe (`rawBody`, xác minh chữ ký, chống trùng `ProcessedWebhookEvent`) | Hệ thống (Stripe signature) |
| `POST` | `/api/payments/me/:transactionId/sync` | Đối chiếu chủ động trạng thái giao dịch từ Stripe khi webhook tới chậm (idempotent) | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/payments/me/:transactionId` | Kiểm tra trạng thái giao dịch thanh toán và lịch sử hoàn tiền | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/seller/refunds/:id/confirm-cod` | `SELLER` xác nhận đã chuyển khoản hoàn tiền thủ công cho đơn `COD` kèm ảnh minh chứng riêng tư | `SELLER` (chủ sở hữu đơn) |
| `GET` | `/api/admin/payments` | Theo dõi giao dịch thanh toán và lịch sử `RefundRecord` toàn nền tảng | `ADMIN` |
| `POST` | `/api/admin/refunds/:id/retry` | Thử lại lệnh hoàn tiền Stripe cho `RefundRecord` đang ở trạng thái `FAILED` | `ADMIN` |

### `returns`

*(Khung endpoint cho `US-14`, `US-15`, `BR-ORDER-06`, `BR-ORDER-10`, `BR-INV-05`, `BR-PAY-05`, `BR-PAY-06` — chi tiết contract: [modules/returns.md](modules/returns.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/returns` | `CUSTOMER` gửi yêu cầu trả hàng/hoàn tiền theo từng món cho đơn `DELIVERED` | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/returns/me` | Danh sách yêu cầu trả hàng của khách | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/seller/returns` | Danh sách yêu cầu trả hàng thuộc cửa hàng | `SELLER` (chủ sở hữu) |
| `PATCH` | `/api/seller/returns/:id/approve` | `SELLER` chấp thuận yêu cầu trả hàng | `SELLER` (chủ sở hữu) |
| `PATCH` | `/api/seller/returns/:id/reject` | `SELLER` từ chối yêu cầu trả hàng (mở cửa sổ `K` ngày tranh chấp) | `SELLER` (chủ sở hữu) |
| `PATCH` | `/api/seller/returns/:id/confirm-received` | `SELLER` xác nhận đã nhận hàng hoàn về kho (`ITEM_RETURNED` → `COMPLETED` + hoàn tiền) | `SELLER` (chủ sở hữu) |

### `disputes`

*(Khung endpoint cho `US-18`, `BR-AUTH-02`, `BR-ORDER-10` — chi tiết contract: [modules/disputes.md](modules/disputes.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/disputes` | `CUSTOMER` mở tranh chấp (sau khi bị từ chối trả hàng hoặc quá hạn phản hồi `3 ngày`) | `CUSTOMER` (chủ sở hữu) |
| `GET` | `/api/disputes/me` | Danh sách tranh chấp của khách hàng hoặc của cửa hàng | `CUSTOMER` / `SELLER` (liên quan) |
| `GET` | `/api/disputes/:id` | Xem chi tiết hồ sơ tranh chấp và bằng chứng liên quan | `CUSTOMER` / `SELLER` (liên quan) hoặc `ADMIN` |
| `POST` | `/api/disputes/:id/evidences` | `CUSTOMER` hoặc `SELLER` nộp thêm bằng chứng/giải trình | `CUSTOMER` / `SELLER` (liên quan) |
| `GET` | `/api/admin/disputes` | Danh sách tranh chấp toàn nền tảng | `ADMIN` |
| `PATCH` | `/api/admin/disputes/:id/status` | Chuyển trạng thái tiếp nhận (`OPEN → UNDER_REVIEW`) hoặc đóng hồ sơ (`CLOSED`) | `ADMIN` |
| `PATCH` | `/api/admin/disputes/:id/resolve` | `ADMIN` ra quyết định cuối `RESOLVED` (ép hoàn tiền hoặc giữ quyết định `SELLER`) | `ADMIN` |

### `reviews`

*(Khung endpoint cho `US-17`, `BR-REVIEW-01`..`04`, `BR-ORDER-12` — chi tiết contract: [modules/reviews.md](modules/reviews.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/products/:productId/reviews` | Danh sách đánh giá `VISIBLE` của sản phẩm | Công khai (`GUEST`+) |
| `POST` | `/api/reviews` | Tạo đánh giá 1–5 sao kèm ảnh (chỉ khi có đơn `COMPLETED`) | `CUSTOMER` (chủ sở hữu đơn) |
| `POST` | `/api/reviews/:id/reply` | `SELLER` tạo hoặc sửa phản hồi của mình | `SELLER` (chủ shop của sản phẩm) |
| `POST` | `/api/reviews/:id/report` | Báo cáo đánh giá vi phạm | Đã đăng nhập (`CUSTOMER`, `SELLER`) |
| `GET` | `/api/admin/reviews/reported` | Danh sách đánh giá đang `REPORTED` | `ADMIN` |
| `PATCH` | `/api/admin/reviews/:id/moderate` | `ADMIN` ẩn (`HIDDEN`) hoặc giữ hiển thị (`VISIBLE`) đánh giá | `ADMIN` |

### `reports`

*(Khung endpoint cho `US-19`, `BR-REPORT-01`, `BR-REPORT-02`, `BR-NOTIF-02` — chi tiết contract: [modules/reports.md](modules/reports.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/seller/reports/overview` | Doanh thu, số đơn, sản phẩm bán chạy, tồn kho của cửa hàng mình | `SELLER` (chủ sở hữu) |
| `GET` | `/api/admin/reports/overview` | Thống kê người dùng, cửa hàng, sản phẩm, đơn hàng, GMV và badge đếm `PENDING_REVIEW`/`REPORTED` | `ADMIN` |

### `rooms`

*(Khung endpoint cho `US-01`..`US-05`, `US-10`, `US-20`, `BR-ROOM-01`..`05`, `BR-AI-01`..`06`, `BR-DATA-01`..`04`, `BR-SPATIAL-01`..`06` — chi tiết contract: [modules/rooms.md](modules/rooms.md))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/sample-rooms` | Danh sách không gian 3D mẫu công khai | Công khai (`GUEST`+) |
| `GET` | `/api/admin/sample-rooms` | Danh sách không gian 3D mẫu cho quản trị (kèm trạng thái `isActive`) | `ADMIN` |
| `POST` | `/api/admin/sample-rooms` | Tạo không gian 3D mẫu công khai | `ADMIN` |
| `PATCH` | `/api/admin/sample-rooms/:id` | Cập nhật thông tin hoặc bố cục không gian 3D mẫu | `ADMIN` |
| `DELETE` | `/api/admin/sample-rooms/:id` | Xóa hoặc ẩn không gian 3D mẫu | `ADMIN` |
| `GET` | `/api/rooms` | Danh sách không gian sống 3D riêng tư của bản thân | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/rooms` | Tạo không gian sống mới (`MANUAL_BUILDER`, `IMAGE_UPLOAD`, `GUIDED_SCAN`) | `CUSTOMER` |
| `GET` | `/api/rooms/:id` | Chi tiết không gian sống 3D và phương án thiết kế | `CUSTOMER` (chủ sở hữu) |
| `PATCH` | `/api/rooms/:id` | Cập nhật thông tin/kích thước phòng hoặc chuyển từ `FAILED`/`PENDING_CONFIRMATION` sang `MANUAL_BUILDER` | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/rooms/:id/scan-images` | Gửi khung hình đã chọn/ảnh upload (từ chối định dạng video) để tái dựng | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/rooms/:id/reconstruct` | Kích hoạt tái dựng mô hình 3D hoặc thử lại khi `FAILED` *(P2)* | `CUSTOMER` (chủ sở hữu) |
| `PATCH` | `/api/rooms/:id/confirm` | Xác nhận hoặc điều chỉnh kích thước, cấu trúc sang `CONFIRMED` | `CUSTOMER` (chủ sở hữu) |
| `DELETE` | `/api/rooms/:id` | Xóa không gian sống và toàn bộ ảnh quét liên quan (`DELETED`/`PURGED`) | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/rooms/:id/designs` | Tạo phương án thiết kế mới cho phòng | `CUSTOMER` (chủ sở hữu) |
| `PATCH` | `/api/rooms/:id/designs/:designId` | Cập nhật đồ `OWNED`/`TO_BUY`, kiểm tra kích thước & va chạm (chặn `409` nếu chưa `CONFIRMED`) | `CUSTOMER` (chủ sở hữu) |
| `DELETE` | `/api/rooms/:id/designs/:designId` | Xóa phương án thiết kế thuộc phòng của bản thân | `CUSTOMER` (chủ sở hữu) |
| `POST` | `/api/rooms/:id/designs/ai-suggest` | Yêu cầu AI gợi ý bố trí/sản phẩm thay thế khớp kích thước và ngân sách | `CUSTOMER` (chủ sở hữu) |

### `notifications`

*(Khung endpoint cho `US-21`, `BR-NOTIF-01`, `BR-NOTIF-02` — chi tiết contract: [modules/infra.md](modules/infra.md#1-module-notifications))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/notifications` | Danh sách thông báo trên chuông và số chưa đọc của bản thân | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |
| `PATCH` | `/api/notifications/:id/read` | Đánh dấu 1 thông báo là đã đọc | Đã đăng nhập (chủ sở hữu) |
| `PATCH` | `/api/notifications/read-all` | Đánh dấu tất cả thông báo của mình là đã đọc | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |

### `realtime`

*(Giao thức Socket.IO cho `ADR-0010` — không dùng REST CRUD — chi tiết contract: [modules/infra.md](modules/infra.md#2-module-realtime-socketio--adr-0010))*

| Event / Room | Hướng | Mô tả | Xác thực |
| --- | --- | --- | --- |
| Handshake (`auth.token`) | Client → Server | Xác thực JWT khi kết nối, kiểm tra `UserStatus === ACTIVE`, tự join `user:<userId>` | Đã đăng nhập |
| `notification:new` | Server → Room | Đẩy thông báo chuông mới (`NotificationType`) tức thì | Chủ sở hữu room |
| `room:reconstruction-progress` | Server → Room | Cập nhật tiến trình tái dựng phòng 3D (`PROCESSING` / `PENDING_CONFIRMATION` / `FAILED`) mà không tạo bản ghi chuông | Chủ sở hữu phòng |

### `storage`

*(Adapter lưu trữ cho `STACK.md` — tách rõ ảnh công khai Phase 1 và tài liệu riêng tư — chi tiết contract: [modules/infra.md](modules/infra.md#3-module-storage))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/storage/public-images` | Tải ảnh công khai (`JPEG/PNG/WebP`, `<= 5 MB`) phục vụ sản phẩm, biến thể, logo shop, đánh giá | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |
| `POST` | `/api/storage/private-files` | Tải file riêng tư (hồ sơ xác minh shop, bằng chứng trả hàng/tranh chấp, minh chứng hoàn tiền `COD`; lưu kho riêng tư) | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) |
| `GET` | `/api/storage/private-files/:id` | Cấp Signed URL ngắn hạn hoặc stream file riêng tư sau khi BE kiểm tra quyền sở hữu / `ADMIN` | Chủ sở hữu, bên liên quan đơn hoặc `ADMIN` |

### `mail`

*(Module hạ tầng nội bộ — không mở endpoint REST trực tiếp; được gọi qua `EventBus` hoặc `auth` khi gửi OTP và email vận hành — chi tiết: [modules/infra.md](modules/infra.md#5-module-nội-bộ-mail--ai))*

### `ai`

*(Module hạ tầng `AiModule` dạng adapter — không mở endpoint REST trực tiếp; được gọi nội bộ từ `rooms` và `catalog` kèm timeout và fallback — chi tiết: [modules/infra.md](modules/infra.md#5-module-nội-bộ-mail--ai))*

### `scheduler`

*(Endpoint nội bộ cho GitHub Actions Cron gọi định kỳ khi Render free ngủ — `ADR-0009` — chi tiết contract: [modules/infra.md](modules/infra.md#4-module-scheduler-internal-cron-jobs--adr-0009))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `POST` | `/api/internal/jobs/orders-autocomplete` | Tự chuyển đơn `DELIVERED` quá `N=7 ngày` / `K=3 ngày` sang `COMPLETED` (`BR-ORDER-10`) | Hệ thống (`x-cron-secret`) |
| `POST` | `/api/internal/jobs/orders-sla-timeout` | Tự hủy đơn `PENDING_CONFIRMATION` quá `48h` & mở quyền tranh chấp `ReturnRequest` quá `3 ngày` (`BR-ORDER-12`) | Hệ thống (`x-cron-secret`) |
| `POST` | `/api/internal/jobs/payments-expire` | Hủy đơn online quá hạn thanh toán `30 phút` (`EXPIRED`) và nhả `reservedStock` (`BR-INV-04`) | Hệ thống (`x-cron-secret`) |
| `POST` | `/api/internal/jobs/scan-images-purge` | Xóa tự động ảnh quét phòng tạm hết hạn `24h` sang `PURGED` (`BR-DATA-02`) | Hệ thống (`x-cron-secret`) |

### `health`

*(Endpoint kiểm tra tình trạng sống của dịch vụ Backend cho dev và Render — chi tiết contract: [modules/infra.md](modules/infra.md#6-module-health-kiểm-tra-tình-trạng-dịch-vụ))*

| Method | URL | Mô tả | Quyền |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Kiểm tra tình trạng hoạt động của dịch vụ Backend (healthcheck cho dev/Render) | Công khai (`GUEST`+) |
