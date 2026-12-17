---
status: approved
updated: 2026-12-17
---

# Bản đồ trang

Danh sách mọi trang của frontend: ai vào được, đường dẫn, guard, story liên quan và trạng thái spec. Đây là đầu vào cho skill `/page-spec`. Vai trò và quyền khớp [rbac-matrix.md](../architecture/rbac-matrix.md), story khớp [user-stories.md](../requirements/user-stories.md), giao diện và layout khớp [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md), endpoint khớp [api-spec.md](../api-spec/api-spec.md).

Mức ưu tiên triển khai bám sát lộ trình 3 giai đoạn:
- `P0`: Giai đoạn 1 – Nền tảng thương mại điện tử (cốt lõi).
- `P1`: Giai đoạn 2 – Spatial Commerce và AI (`Manual Room Builder`, đặt thử nội thất, kiểm tra tương thích, đề xuất AI).
- `P2`: Giai đoạn 3 – Tái dựng không gian nâng cao (`Guided Room Scan`, `Image Upload`).

## Hành trình chính

### 1. Khách vãng lai (`GUEST`)

```mermaid
flowchart LR
    HOME["/ (Trang chủ)"] --> PROD["/products (Danh sách & lọc)"]
    HOME --> SAMPLE["/sample-rooms (Không gian 3D mẫu)"]
    PROD --> COMP["/products/compare (So sánh SP)"]
    PROD --> DETAIL["/products/[slug] (Chi tiết SP & 3D)"]
    DETAIL --> SHOP["/shops/[slug] (Trang cửa hàng)"]
    DETAIL --> REG["/register (Đăng ký)"]
    DETAIL --> LOGIN["/login (Đăng nhập)"]
```

### 2. Khách hàng (`CUSTOMER`)

```mermaid
flowchart LR
    HOME["/ (Trang chủ)"] --> DETAIL["/products/[slug] (Chi tiết SP & 3D)"]
    DETAIL --> CART["/cart (Giỏ hàng đa shop)"]
    CART --> CHECKOUT["/checkout (Đặt hàng tách đơn)"]
    CHECKOUT --> RESULT["/checkout/result (Kết quả thanh toán)"]
    RESULT --> ORDERS["/account/orders (Đơn hàng của tôi)"]
    ORDERS --> ORDER_DETAIL["/account/orders/[id] (Chi tiết, hủy, nhận, đánh giá, trả hàng)"]
    ORDER_DETAIL --> RETURNS["/account/returns (Trả hàng & hoàn tiền)"]
    RETURNS --> DISPUTES["/account/disputes (Tranh chấp)"]
    DISPUTES --> DISPUTE_DETAIL["/account/disputes/[id] (Chi tiết tranh chấp)"]

    HOME --> ROOMS["/rooms (Phòng 3D của tôi)"]
    ROOMS --> ROOM_NEW["/rooms/new (Tạo phòng 3D)"]
    ROOM_NEW --> ROOM_CONFIRM["/rooms/[id]/confirm (Theo dõi & xác nhận kích thước)"]
    ROOM_NEW --> ROOM_STUDIO["/rooms/[id] (Studio 3D & AI gợi ý)"]
    ROOM_CONFIRM --> ROOM_STUDIO
    ROOM_STUDIO --> CART
```

### 3. Nhà bán hàng (`SELLER`)

```mermaid
flowchart LR
    BECOME["/account/become-seller (Đăng ký, theo dõi & nộp lại hồ sơ)"] -->|"Được ADMIN duyệt (APPROVED)"| SELLER_DASH["/seller (Tổng quan cửa hàng)"]
    SELLER_DASH --> SELLER_SHOP["/seller/shop (Hồ sơ cửa hàng)"]
    SELLER_DASH --> SELLER_PROD["/seller/products (Sản phẩm của shop)"]
    SELLER_PROD --> SELLER_PROD_NEW["/seller/products/new (Đăng sản phẩm & 3D)"]
    SELLER_PROD --> SELLER_PROD_EDIT["/seller/products/[id] (Sửa SP, biến thể & phản hồi đánh giá)"]
    SELLER_DASH --> SELLER_ORD["/seller/orders (Đơn hàng cửa hàng)"]
    SELLER_ORD --> SELLER_ORD_DETAIL["/seller/orders/[id] (Xác nhận, giao hàng, hoàn kho)"]
    SELLER_DASH --> SELLER_RET["/seller/returns (Xử lý trả hàng & hoàn COD)"]
    SELLER_RET --> SELLER_DISP["/seller/disputes (Tranh chấp của shop)"]
    SELLER_DISP --> SELLER_DISP_DETAIL["/seller/disputes/[id] (Giải trình & bằng chứng)"]
    SELLER_DASH --> SELLER_PROMO["/seller/promotions (Mã giảm giá SHOP)"]
```

### 4. Quản trị viên (`ADMIN`)

```mermaid
flowchart LR
    ADMIN_DASH["/admin (Tổng quan nền tảng & badge chờ duyệt)"] --> ADMIN_USERS["/admin/users (Quản lý tài khoản)"]
    ADMIN_DASH --> ADMIN_SHOPS["/admin/shops (Duyệt & khóa cửa hàng)"]
    ADMIN_DASH --> ADMIN_CAT["/admin/catalog (Danh mục & thương hiệu)"]
    ADMIN_DASH --> ADMIN_PRODS["/admin/products (Kiểm duyệt sản phẩm & 3D)"]
    ADMIN_DASH --> ADMIN_REVIEWS["/admin/reviews (Kiểm duyệt đánh giá bị báo cáo)"]
    ADMIN_DASH --> ADMIN_ORDERS["/admin/orders (Giám sát đơn & phí vận chuyển)"]
    ADMIN_DASH --> ADMIN_PAY["/admin/payments (Giao dịch & retry hoàn tiền Stripe)"]
    ADMIN_DASH --> ADMIN_PROMO["/admin/promotions (Khuyến mãi PLATFORM)"]
    ADMIN_DASH --> ADMIN_DISP["/admin/disputes (Danh sách tranh chấp)"]
    ADMIN_DISP --> ADMIN_DISP_DETAIL["/admin/disputes/[id] (Ra quyết định tranh chấp)"]
    ADMIN_DASH --> ADMIN_SAMPLE["/admin/sample-rooms (Không gian 3D mẫu)"]
```

## Danh sách trang

### Vùng công khai `(public)`

| Vùng | Trang | Đường dẫn | Guard | Story | Ưu tiên | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| `(public)` | Trang chủ | `/` | Công khai (`GUEST`+) | `US-09` | `P0` | [approved](pages/home.md) |
| `(public)` | Danh sách, tìm kiếm & lọc sản phẩm | `/products` | Công khai (`GUEST`+; tìm bằng ảnh mở ở P2) | `US-09` | `P0` | [approved](pages/products-list.md) |
| `(public)` | So sánh sản phẩm | `/products/compare` | Công khai (`GUEST`+) | `US-09` | `P0` | [approved](pages/products-compare.md) |
| `(public)` | Chi tiết sản phẩm, 3D & đánh giá | `/products/[slug]` | Công khai (`GUEST`+; thích/báo cáo/phản hồi cần đăng nhập) | `US-09`, `US-11`, `US-17` | `P0` | [approved](pages/product-detail.md) |
| `(public)` | Trang cửa hàng công khai | `/shops/[slug]` | Công khai (`GUEST`+) | `US-07`, `US-09` | `P0` | [approved](pages/shop-public.md) |
| `(public)` | Không gian 3D mẫu công khai | `/sample-rooms` | Công khai (`GUEST`+) | `US-09` | `P1` | [approved](pages/sample-rooms.md) |
| `(public)` | Đăng nhập | `/login` | Chỉ `GUEST` (đã đăng nhập điều hướng về trang chính) | `US-06` | `P0` | [approved](pages/auth-login.md) |
| `(public)` | Đăng ký & xác minh OTP email | `/register` | Chỉ `GUEST` (đã đăng nhập điều hướng về trang chính) | `US-06` | `P0` | [approved](pages/auth-register.md) |
| `(public)` | Quên & đặt lại mật khẩu bằng OTP | `/forgot-password` | Chỉ `GUEST` | `US-06` | `P0` | [approved](pages/auth-forgot-password.md) |
| `(public)` | Không đủ quyền truy cập | `/403` | Công khai | `US-05`, `US-06`, `US-07`, `US-08`, `US-15`, `US-16`, `US-17`, `US-18`, `US-19`, `US-21` | `P0` | [approved](pages/error-403.md) |

### Vùng tài khoản dùng chung `(authenticated)`

| Vùng | Trang | Đường dẫn | Guard | Story | Ưu tiên | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| `(authenticated)` | Hồ sơ tài khoản & bảo mật | `/account` | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`) | `US-06` | `P0` | [approved](pages/account-profile.md) |
| `(authenticated)` | Trung tâm thông báo trên chuông | `/account/notifications` | Đã đăng nhập (`CUSTOMER`, `SELLER`, `ADMIN`, chủ sở hữu) | `US-21` | `P0` | [approved](pages/account-notifications.md) |

### Vùng khách hàng `(customer)`

| Vùng | Trang | Đường dẫn | Guard | Story | Ưu tiên | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| `(customer)` | Giỏ hàng đa nhà bán hàng | `/cart` | Đăng nhập (`CUSTOMER`) | `US-11` | `P0` | [approved](pages/cart.md) |
| `(customer)` | Đặt hàng & thanh toán | `/checkout` | Đăng nhập (`CUSTOMER`) | `US-12`, `US-13` | `P0` | [approved](pages/checkout.md) |
| `(customer)` | Kết quả thanh toán & đối chiếu Stripe | `/checkout/result` | Đăng nhập (`CUSTOMER`, chủ sở hữu giao dịch) | `US-13` | `P0` | [approved](pages/checkout-result.md) |
| `(customer)` | Sổ địa chỉ nhận hàng | `/account/addresses` | Đăng nhập (`CUSTOMER`, chủ sở hữu) | `US-12` | `P0` | [approved](pages/account-addresses.md) |
| `(customer)` | Danh sách sản phẩm yêu thích | `/account/wishlist` | Đăng nhập (`CUSTOMER`, chủ sở hữu) | `US-09` | `P0` | [approved](pages/account-wishlist.md) |
| `(customer)` | Danh sách đơn hàng của tôi | `/account/orders` | Đăng nhập (`CUSTOMER`, chủ sở hữu) | `US-14` | `P0` | [approved](pages/account-orders.md) |
| `(customer)` | Chi tiết đơn hàng, đánh giá & trả hàng | `/account/orders/[id]` | Đăng nhập (`CUSTOMER`, BE kiểm tra ownership) | `US-13`, `US-14`, `US-17` | `P0` | [approved](pages/account-order-detail.md) |
| `(customer)` | Yêu cầu trả hàng & hoàn tiền của tôi | `/account/returns` | Đăng nhập (`CUSTOMER`, chủ sở hữu) | `US-14`, `US-18` | `P0` | [approved](pages/account-returns.md) |
| `(customer)` | Danh sách tranh chấp của tôi | `/account/disputes` | Đăng nhập (`CUSTOMER`, bên liên quan) | `US-18` | `P0` | [approved](pages/account-disputes.md) |
| `(customer)` | Chi tiết tranh chấp & bổ sung bằng chứng | `/account/disputes/[id]` | Đăng nhập (`CUSTOMER`, BE kiểm tra bên liên quan) | `US-18` | `P0` | [approved](pages/account-dispute-detail.md) |
| `(customer)` | Đăng ký mở cửa hàng | `/account/become-seller` | Đăng nhập (`CUSTOMER`) | `US-07` | `P0` | [approved](pages/account-become-seller.md) |
| `(customer)` | Danh sách không gian sống 3D riêng tư | `/rooms` | Đăng nhập (`CUSTOMER`, chủ sở hữu) | `US-01`, `US-02`, `US-05`, `US-20` | `P1` | [approved](pages/rooms-list.md) |
| `(customer)` | Tạo không gian sống 3D mới | `/rooms/new` | Đăng nhập (`CUSTOMER`; P1: `MANUAL_BUILDER`, P2: thêm `IMAGE_UPLOAD` & `GUIDED_SCAN` không video) | `US-01`, `US-02`, `US-20` | `P1` | [approved](pages/room-new.md) |
| `(customer)` | Theo dõi tái dựng & xác nhận kích thước | `/rooms/[id]/confirm` | Đăng nhập (`CUSTOMER`, BE kiểm tra ownership) | `US-01`, `US-03`, `US-05` | `P2` | [approved](pages/room-confirm.md) |
| `(customer)` | Studio không gian 3D & thiết kế nội thất | `/rooms/[id]` | Đăng nhập (`CUSTOMER`, BE kiểm tra ownership) | `US-04`, `US-05`, `US-10`, `US-11` | `P1` | [approved](pages/room-studio.md) |

### Vùng quản lý nhà bán hàng `(seller)`

| Vùng | Trang | Đường dẫn | Guard | Story | Ưu tiên | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| `(seller)` | Tổng quan & báo cáo cửa hàng | `/seller` | Đăng nhập (`SELLER`, chủ sở hữu shop) | `US-19` | `P0` | [approved](pages/seller-dashboard.md) |
| `(seller)` | Hồ sơ cửa hàng | `/seller/shop` | Đăng nhập (`SELLER`, chủ sở hữu shop) | `US-07` | `P0` | [approved](pages/seller-shop.md) |
| `(seller)` | Danh sách sản phẩm của cửa hàng | `/seller/products` | Đăng nhập (`SELLER`, chủ sở hữu shop) | `US-08` | `P0` | [approved](pages/seller-products.md) |
| `(seller)` | Tạo sản phẩm mới & mô hình 3D | `/seller/products/new` | Đăng nhập (`SELLER`, shop `APPROVED`) | `US-08` | `P0` | [approved](pages/seller-product-new.md) |
| `(seller)` | Sửa sản phẩm, biến thể & phản hồi đánh giá | `/seller/products/[id]` | Đăng nhập (`SELLER`, BE kiểm tra ownership; chỉ xem khi shop `SUSPENDED`) | `US-08`, `US-17` | `P0` | [approved](pages/seller-product-edit.md) |
| `(seller)` | Danh sách đơn hàng cửa hàng | `/seller/orders` | Đăng nhập (`SELLER`, chủ sở hữu shop) | `US-15` | `P0` | [approved](pages/seller-orders.md) |
| `(seller)` | Chi tiết đơn hàng & cập nhật vận chuyển | `/seller/orders/[id]` | Đăng nhập (`SELLER`, BE kiểm tra ownership) | `US-15` | `P0` | [approved](pages/seller-order-detail.md) |
| `(seller)` | Xử lý trả hàng & xác nhận hoàn tiền COD | `/seller/returns` | Đăng nhập (`SELLER`, chủ sở hữu shop) | `US-13`, `US-15` | `P0` | [approved](pages/seller-returns.md) |
| `(seller)` | Danh sách tranh chấp của cửa hàng | `/seller/disputes` | Đăng nhập (`SELLER`, bên liên quan) | `US-18` | `P0` | [approved](pages/seller-disputes.md) |
| `(seller)` | Chi tiết tranh chấp & giải trình cửa hàng | `/seller/disputes/[id]` | Đăng nhập (`SELLER`, BE kiểm tra bên liên quan) | `US-18` | `P0` | [approved](pages/seller-dispute-detail.md) |
| `(seller)` | Quản lý mã giảm giá cửa hàng (`SHOP`) | `/seller/promotions` | Đăng nhập (`SELLER`, shop `APPROVED` khi tạo/bật; chỉ xem khi shop `SUSPENDED`) | `US-16` | `P0` | [approved](pages/seller-promotions.md) |

### Vùng quản trị nền tảng `(admin)`

| Vùng | Trang | Đường dẫn | Guard | Story | Ưu tiên | Spec |
| --- | --- | --- | --- | --- | --- | --- |
| `(admin)` | Tổng quan nền tảng & badge kiểm duyệt | `/admin` | Đăng nhập (`ADMIN`) | `US-08`, `US-17`, `US-19` | `P0` | [approved](pages/admin-dashboard.md) |
| `(admin)` | Quản lý tài khoản người dùng | `/admin/users` | Đăng nhập (`ADMIN`) | `US-06` | `P0` | [approved](pages/admin-users.md) |
| `(admin)` | Kiểm duyệt & tạm khóa cửa hàng | `/admin/shops` | Đăng nhập (`ADMIN`) | `US-07` | `P0` | [approved](pages/admin-shops.md) |
| `(admin)` | Quản lý danh mục & thương hiệu | `/admin/catalog` | Đăng nhập (`ADMIN`) | `US-08` | `P0` | [approved](pages/admin-catalog.md) |
| `(admin)` | Kiểm duyệt sản phẩm & mô hình 3D | `/admin/products` | Đăng nhập (`ADMIN`) | `US-08` | `P0` | [approved](pages/admin-products.md) |
| `(admin)` | Giám sát đơn hàng & phí vận chuyển khu vực | `/admin/orders` | Đăng nhập (`ADMIN`) | `US-12`, `US-15` | `P0` | [approved](pages/admin-orders.md) |
| `(admin)` | Giám sát thanh toán & thử lại hoàn tiền Stripe | `/admin/payments` | Đăng nhập (`ADMIN`) | `US-13` | `P0` | [approved](pages/admin-payments.md) |
| `(admin)` | Quản lý khuyến mãi toàn nền tảng (`PLATFORM`) | `/admin/promotions` | Đăng nhập (`ADMIN`) | `US-16` | `P0` | [approved](pages/admin-promotions.md) |
| `(admin)` | Kiểm duyệt đánh giá bị báo cáo | `/admin/reviews` | Đăng nhập (`ADMIN`) | `US-17` | `P0` | [approved](pages/admin-reviews.md) |
| `(admin)` | Danh sách tranh chấp toàn nền tảng | `/admin/disputes` | Đăng nhập (`ADMIN`) | `US-18` | `P0` | [approved](pages/admin-disputes.md) |
| `(admin)` | Chi tiết & ra quyết định tranh chấp | `/admin/disputes/[id]` | Đăng nhập (`ADMIN`) | `US-18` | `P0` | [approved](pages/admin-dispute-detail.md) |
| `(admin)` | Quản lý không gian 3D mẫu công khai | `/admin/sample-rooms` | Đăng nhập (`ADMIN`) | `US-09` | `P1` | [approved](pages/admin-sample-rooms.md) |

## Layout

Các vùng giao diện tuân thủ cấu trúc và điểm ngắt trong [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) (mục 5) và [frontend.md](../../.agents/rules/frontend.md):

| Nhóm trang | Áp dụng cho | Máy tính (`>= 1024px`) | Điện thoại (`< 768px`) |
| --- | --- | --- | --- |
| Trang chủ & trải nghiệm 3D | `/`, `/sample-rooms`, `/rooms/[id]` | Tràn màn hình; `/rooms/[id]` có bảng nổi bên phải trên nền kính mờ | Tràn màn hình; bảng nổi chuyển thành bảng kéo từ dưới lên; **ẩn thanh điều hướng dưới** trong `/rooms/[id]` và `/sample-rooms` (luôn có nút quay lại); trên `375px`, `/rooms/[id]` hỗ trợ xem cảnh 3D, chạm chọn món, đổi biến thể, xem cảnh báo và thêm giỏ, kèm gợi ý dùng máy tính cho thao tác kéo thả bố trí nâng cao |
| Mua sắm & tài khoản | `(public)` còn lại (trừ auth và `/403`), `(authenticated)` và `(customer)` còn lại | Header cố định (tìm kiếm, danh mục, chuông thông báo, giỏ hàng, tài khoản) + container tối đa `1280px` + Footer | Một cột (lưới sản phẩm `2` cột ở `375px`, `3` cột ở `md`, `4` cột ở `xl`) + **thanh điều hướng dưới 5 mục**; riêng `/products/[slug]` có thanh hành động cố định nằm ngay trên thanh dưới |
| Thanh toán | `/checkout`, `/checkout/result` | Header tối giản chống phân tâm + container `1280px` | Một cột + **ẩn thanh điều hướng dưới** để tập trung hoàn tất đơn hàng |
| Xác thực & lỗi quyền | `/login`, `/register`, `/forgot-password`, `/403` | Khung thẻ căn giữa trên nền `page`, không hiển thị Footer đầy đủ | Một cột căn giữa, tối giản, không thanh điều hướng dưới |
| Quản lý | Toàn bộ `(seller)` và `(admin)` | Thanh bên trái `248px` (thu gọn được) + Topbar (breadcrumb, chuông thông báo, menu tài khoản) + vùng nội dung tràn phần còn lại | Thanh bên mở dạng ngăn kéo (drawer); bảng dữ liệu có khung cuộn ngang riêng |

### Quy tắc điều hướng và phân quyền tuyến

- **Thanh điều hướng dưới trên điện thoại (khu mua hàng):** gồm đúng 5 mục `Trang chủ` (`/`), `Danh mục` (`/products`), `Phòng 3D` (`/rooms`), `Giỏ hàng` (`/cart`), `Tài khoản` (`/account`).
- **Chuyển vùng cho tài khoản đa vai trò (`CUSTOMER` kiêm `SELLER`):** không cần đăng xuất; tài khoản có `SELLER` thấy lối vào `Kênh nhà bán hàng` (`/seller`) trong menu tài khoản ở Header và trong `/account`, đồng thời Topbar của `(seller)` có nút quay về trang mua sắm (`/`).
- **Bảo vệ route:**
  - Người dùng chưa đăng nhập vào vùng `(authenticated)`, `(customer)`, `(seller)`, `(admin)` bị chuyển tới `/login?redirect=<path>`.
  - Người dùng đã đăng nhập nhưng thiếu vai trò hoặc Backend trả `403` bị điều hướng tới `/403`, tuyệt đối không tự đăng xuất.
  - Đường dẫn không khớp trả về `not-found.tsx`; các trang chi tiết riêng tư dùng `UUID` và phụ thuộc kiểm tra quyền sở hữu ở Backend.

## Ghi chú và điểm cần lưu ý cho giai đoạn sau

1. **Phản hồi đánh giá của `SELLER`:** được gắn ngay tại tab Đánh giá trong trang sửa sản phẩm `/seller/products/[id]` và trực tiếp trên `/products/[slug]` (dùng `GET /api/products/:productId/reviews` và `POST /api/reviews/:id/reply`). Nếu giai đoạn sau cần một trang hộp thư đánh giá tập trung `/seller/reviews`, cần bổ sung endpoint `GET /api/seller/reviews` vào [api-spec.md](../api-spec/api-spec.md).
