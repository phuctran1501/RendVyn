---
status: approved
updated: 2026-12-24
---

# Thiết kế cơ sở dữ liệu

Quy ước schema, quy trình migration, sơ đồ quan hệ và từ điển dữ liệu cho CSDL **PostgreSQL + Prisma 6** của RENDVYN. Giá trị enum lấy chuẩn từ [enum.md](../business/enum.md). Module sở hữu bảng nằm ở [system-architecture.md](../architecture/system-architecture.md) mục 3.

## 1. Quy ước schema

| Thứ | Quy ước |
| --- | --- |
| Tên model | PascalCase số ít: `User`, `ProductVariant`, `OrderItem` |
| Tên trường | camelCase: `createdAt`, `shopId`, `reservedStock` |
| Khóa chính | `id`, kiểu **UUID** (`UUID` trong PostgreSQL / `@default(uuid())` trong Prisma) |
| Khóa ngoại | `<tênModelSốÍt>Id`, có `@relation` rõ ràng |
| Thời gian | Mọi model có `createdAt` và `updatedAt` (hoặc bảng nhật ký bất biến có `createdAt`), lưu chuẩn `UTC` (`timestamptz`) |
| Trạng thái | Dùng đúng enum trong [enum.md](../business/enum.md) |
| Tiền tệ (`VND`) | Số nguyên `Int` (hoặc `BigInt` cho tổng doanh thu), không dùng số thực (`Float`) |
| Kích thước vật lý | Số nguyên theo đơn vị thống nhất (`mm` hoặc `cm`, chốt thống nhất `cm` dùng kiểu `Decimal`/`Int` không mất độ chính xác — kiểm tra khớp kích thước 3D theo `BR-CATALOG-07`) |
| Xóa | Dữ liệu đã phát sinh quan hệ thì **ẩn bằng trạng thái** hoặc `deletedAt`, không xóa cứng |
| Chỉ mục | Đánh index trên khóa ngoại, trường hay lọc/sắp xếp, và `unique` cho dữ liệu không được trùng (`email`, `slug`, `idempotencyKey`, `stripeEventId`...) |

## 2. Quy trình migration

- **Người được sửa schema và chạy migration:** Mọi thành viên trong nhóm 3 người tự chạy migration trên Docker PostgreSQL local của mình; chỉ **1 thành viên giữ vai trò DB Lead** được chạy `prisma migrate deploy` trên DB chung/production sau khi PR sửa `schema.prisma` đã được duyệt.
- **Tách biệt CSDL theo môi trường:** Mỗi môi trường chạy DB riêng (**Docker local dev DB**, **Docker local test DB** riêng cho Jest + Supertest, và **DB production** trên Supabase hoặc Neon).
- **An toàn dữ liệu deploy:** Cấm `prisma migrate reset`, cấm seed lại đè dữ liệu và cấm `prisma db push` lên DB production; chỉ dùng `prisma migrate deploy` theo từng migration có chủ đích.
- **Khôi phục khi migration lỗi trên production:** Luôn tạo bản sao lưu snapshot DB trước khi chạy `prisma migrate deploy`; nếu migration gặp lỗi, khôi phục từ bản sao lưu hoặc sửa bằng migration tiến tới (*forward-fix*) và đánh dấu qua `prisma migrate resolve`, tuyệt đối không reset DB.
- Mỗi migration một mục đích, đặt tên mô tả rõ việc thay đổi.
- Thêm cột vào bảng đã có dữ liệu thì cho phép rỗng hoặc có giá trị mặc định.
- Đổi tên hoặc bỏ cột đang dùng: thêm cột mới, chuyển dữ liệu, cập nhật code, rồi mới bỏ cột cũ ở migration sau.
- Agent không tự chạy migration, kể cả trên DB local, khi chưa được người dùng đồng ý.

## 3. Sơ đồ quan hệ

```mermaid
erDiagram
  User ||--o{ RefreshToken : "co"
  User ||--o{ OtpCode : "co"
  User ||--o{ Address : "luu"
  User ||--o{ WishlistItem : "thich"
  User ||--o| Shop : "so huu"
  User ||--o| Cart : "so huu"
  User ||--o{ Order : "dat"
  User ||--o{ Review : "viet"
  User ||--o{ ReviewReport : "bao cao"
  User ||--o{ RoomSpace : "tao"
  User ||--o{ Notification : "nhan"
  User ||--o{ PrivateFile : "tai len"

  Shop ||--o{ Product : "ban"
  Shop ||--o{ Order : "nhan don"
  Shop ||--o{ Promotion : "tao ma"

  Category ||--o{ Category : "cha-con"
  Category ||--o{ Product : "phan loai"
  Brand ||--o{ Product : "thuong hieu"

  Product ||--o{ ProductVariant : "bien the"
  Product ||--o{ ProductMedia : "anh/3D"
  Product ||--o{ WishlistItem : "duoc thich"
  Product ||--o{ Review : "duoc danh gia"

  ProductVariant ||--o{ CartItem : "trong gio"
  ProductVariant ||--o{ OrderItem : "trong don"
  ProductVariant ||--o{ RoomDesignItem : "dat thu"

  Cart ||--o{ CartItem : "chua"

  Promotion ||--o{ PromotionUsage : "luot dung"
  Order ||--o{ OrderItem : "chi tiet"
  Order ||--o{ OrderStatusHistory : "lich su"
  Order ||--o{ ReturnRequest : "yeu cau tra"
  Order ||--o{ PaymentTransactionOrder : "lien ket tt"
  OrderItem ||--o{ ReturnRequestItem : "mon tra"
  OrderItem ||--o{ Review : "danh gia theo mua"

  PaymentTransaction ||--o{ PaymentTransactionOrder : "thanh toan cho"
  PaymentTransaction ||--o{ RefundRecord : "hoan tien"
  ProcessedWebhookEvent }o--|| PaymentTransaction : "chong trung webhook (providerEventId)"

  ReturnRequest ||--o{ ReturnRequestItem : "gom mon"
  ReturnRequest ||--o| Dispute : "tranh chap"
  Dispute ||--o{ DisputeEvidence : "bang chung"

  Review ||--o{ ReviewReport : "bi bao cao"

  RoomSpace ||--o{ ScanImage : "anh quet"
  RoomSpace ||--o{ RoomDesign : "phuong an"
  RoomDesign ||--o{ RoomDesignItem : "noi that"
```

*(Các bảng tra cứu/mẫu độc lập không có khóa ngoại bắt buộc tới user đơn lẻ gồm `ShippingZoneRate` và `SampleRoomSpace`.)*

## 4. Từ điển dữ liệu

### 4.1. Module `auth` & `users`

**User** thuộc module `users`: lưu tài khoản, trạng thái hoạt động và danh sách vai trò (`CUSTOMER`, `SELLER`, `ADMIN`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh người dùng |
| `email` | `String` | Unique, Not Null | Email đăng nhập |
| `passwordHash` | `String` | Not Null | Mật khẩu băm (`bcrypt`) |
| `fullName` | `String` | Not Null | Họ tên hiển thị |
| `phone` | `String?` | Nullable | Số điện thoại liên hệ |
| `avatarUrl` | `String?` | Nullable | Ảnh đại diện |
| `roles` | `String[]` | Default `["CUSTOMER"]` | Tập vai trò (cho phép giữ đồng thời `CUSTOMER` và `SELLER`) |
| `status` | `UserStatus` | Default `ACTIVE` | Trạng thái tài khoản (`ACTIVE`, `LOCKED`) |
| `emailVerifiedAt` | `DateTime?` | Nullable | Thời điểm xác minh email |

**RefreshToken** thuộc module `auth`: lưu refresh token xoay vòng dạng hash phục vụ đăng xuất và thu hồi phiên khi bị khóa.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh token |
| `userId` | `UUID` | FK → `User.id`, Index | Chủ sở hữu phiên |
| `tokenHash` | `String` | Unique, Not Null | Chuỗi băm SHA-256 của refresh token |
| `expiresAt` | `DateTime` | Not Null | Thời điểm hết hạn (7 ngày) |
| `revokedAt` | `DateTime?` | Nullable | Thời điểm bị thu hồi |

**OtpCode** thuộc module `auth`: lưu mã OTP xác minh email / đặt lại mật khẩu dạng hash.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh mã OTP |
| `userId` | `UUID?` | FK → `User.id`, Nullable | Người dùng liên quan |
| `email` | `String` | Index, Not Null | Email nhận OTP |
| `purpose` | `String` | Not Null | Mục đích (`VERIFY_EMAIL`, `RESET_PASSWORD`) |
| `codeHash` | `String` | Not Null | Mã OTP đã băm |
| `attempts` | `Int` | Default `0` | Số lần nhập sai |
| `expiresAt` | `DateTime` | Not Null | Thời điểm hết hạn (5 phút) |
| `usedAt` | `DateTime?` | Nullable | Thời điểm đã sử dụng |

**Address** thuộc module `users`: lưu địa chỉ nhận hàng của `CUSTOMER`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh địa chỉ |
| `userId` | `UUID` | FK → `User.id`, Index | Chủ sở hữu địa chỉ |
| `recipientName` | `String` | Not Null | Tên người nhận |
| `phone` | `String` | Not Null | Số điện thoại nhận hàng |
| `provinceCode` | `String` | Not Null | Mã tỉnh/thành phố (địa chỉ 2 cấp sau 7/2025, tính vùng vận chuyển) |
| `districtName` | `String?` | Nullable | Quận/huyện (tùy chọn giữ tương thích dữ liệu cũ) |
| `wardName` | `String` | Not Null | Phường/xã |
| `streetAddress` | `String` | Not Null | Số nhà, tên đường |
| `isDefault` | `Boolean` | Default `false` | Địa chỉ mặc định |

**WishlistItem** thuộc module `users`: lưu danh sách sản phẩm yêu thích của `CUSTOMER`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh mục yêu thích |
| `userId` | `UUID` | FK → `User.id` | Khách hàng |
| `productId` | `UUID` | FK → `Product.id` | Sản phẩm yêu thích |
| `createdAt` | `DateTime` | Unique(`userId`, `productId`) | Chống trùng lặp sản phẩm yêu thích |

---

### 4.2. Module `shops` & `catalog`

**Shop** thuộc module `shops`: thông tin cửa hàng, hồ sơ xác minh và trạng thái duyệt của `SELLER`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh cửa hàng |
| `ownerId` | `UUID` | Unique FK → `User.id` | Chủ cửa hàng (`1 User = tối đa 1 Shop` trong MVP) |
| `name` | `String` | Not Null | Tên cửa hàng |
| `slug` | `String` | Unique, Not Null | Đường dẫn thân thiện |
| `description` | `String?` | Nullable | Mô tả cửa hàng |
| `logoUrl` | `String?` | Nullable | Logo cửa hàng |
| `provinceCode` | `String` | Not Null | Tỉnh/thành xuất hàng (phục vụ tính phí vận chuyển theo khu vực) |
| `verificationDocFileId` | `UUID?` | FK → `PrivateFile.id`, Nullable | Hồ sơ xác minh đăng ký kinh doanh lưu trong kho riêng tư |
| `approvalStatus` | `ShopApprovalStatus` | Default `PENDING_APPROVAL`, Index | Trạng thái duyệt (`PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `SUSPENDED`) |
| `rejectionReason` | `String?` | Nullable | Lý do từ chối hoặc tạm khóa từ `ADMIN` |

**Category** thuộc module `catalog`: danh mục sản phẩm phân cấp (hỗ trợ lọc theo nhóm phòng/loại đồ).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh danh mục |
| `parentId` | `UUID?` | FK → `Category.id`, Nullable | Danh mục cha |
| `name` | `String` | Not Null | Tên danh mục |
| `slug` | `String` | Unique, Not Null | Slug tìm kiếm |
| `isActive` | `Boolean` | Default `true` | Trạng thái hiển thị |

**Brand** thuộc module `catalog`: thương hiệu sản phẩm dùng chung do `ADMIN` quản lý.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh thương hiệu |
| `name` | `String` | Unique, Not Null | Tên thương hiệu |
| `slug` | `String` | Unique, Not Null | Slug thương hiệu |
| `logoUrl` | `String?` | Nullable | Logo thương hiệu |

**Product** thuộc module `catalog`: thông tin sản phẩm nội thất, kích thước cơ sở và trạng thái kiểm duyệt.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh sản phẩm |
| `shopId` | `UUID` | FK → `Shop.id`, Index | Cửa hàng sở hữu |
| `categoryId` | `UUID` | FK → `Category.id`, Index | Danh mục |
| `brandId` | `UUID?` | FK → `Brand.id`, Nullable | Thương hiệu |
| `name` | `String` | Not Null, Index (FTS/`pg_trgm`) | Tên sản phẩm |
| `slug` | `String` | Unique, Not Null | Đường dẫn sản phẩm |
| `description` | `String` | Not Null | Mô tả chi tiết |
| `styleTags` | `String[]` | Default `[]` | Thẻ phong cách (tối giản, Bắc Âu...) cho tìm kiếm & AI gợi ý |
| `status` | `ProductStatus` | Default `PENDING_REVIEW`, Index | Trạng thái kiểm duyệt (`PENDING_REVIEW`, `ACTIVE`, `REJECTED`, `INACTIVE`, `DISCONTINUED`) |
| `rejectionReason` | `String?` | Nullable | Lý do từ chối từ `ADMIN` |

**ProductVariant** thuộc module `catalog`: biến thể màu sắc/chất liệu/kích thước, giá bán và tồn kho giữ chỗ.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh biến thể |
| `productId` | `UUID` | FK → `Product.id`, Index | Sản phẩm cha |
| `sku` | `String` | Unique, Not Null | Mã SKU |
| `color` | `String` | Not Null | Màu sắc |
| `material` | `String` | Not Null | Chất liệu |
| `widthCm` | `Int` | Not Null | Chiều rộng thực tế (`cm`) |
| `depthCm` | `Int` | Not Null | Chiều sâu thực tế (`cm`) |
| `heightCm` | `Int` | Not Null | Chiều cao thực tế (`cm`) |
| `priceVnd` | `Int` | Not Null | Giá bán (`VND`, số nguyên) |
| `totalStock` | `Int` | Default `0`, Check `>= 0` | Tồn kho thực tế trong kho |
| `reservedStock` | `Int` | Default `0`, Check `>= 0` | Số lượng đang giữ tạm cho đơn chưa giao vận chuyển |
| `status` | `ProductVariantStatus` | Default `ACTIVE`, Index | Trạng thái biến thể (`ACTIVE`, `INACTIVE`) |

**ProductMedia** thuộc module `catalog`: hình ảnh và mô hình 3D dùng chung của sản phẩm (hoặc gắn riêng theo biến thể nếu có).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh media |
| `productId` | `UUID` | FK → `Product.id`, Index | Sản phẩm sở hữu |
| `variantId` | `UUID?` | FK → `ProductVariant.id`, Nullable | Biến thể (tùy chọn) |
| `mediaType` | `String` | Not Null | Loại (`IMAGE`, `MODEL_3D`) |
| `url` | `String` | Not Null | Đường dẫn ảnh / file 3D `.glb`/`.gltf` |
| `sortOrder` | `Int` | Default `0` | Thứ tự hiển thị |

---

### 4.3. Module `cart` & `promotions`

**Cart** thuộc module `cart`: giỏ hàng của mỗi `CUSTOMER`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh giỏ hàng |
| `userId` | `UUID` | Unique FK → `User.id` | Chủ giỏ hàng |

**CartItem** thuộc module `cart`: từng dòng sản phẩm biến thể trong giỏ hàng.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh dòng giỏ hàng |
| `cartId` | `UUID` | FK → `Cart.id` | Giỏ hàng cha |
| `variantId` | `UUID` | FK → `ProductVariant.id` | Biến thể sản phẩm |
| `quantity` | `Int` | Check `>= 1` | Số lượng đặt mua |
| `sourceRoomDesignId` | `UUID?` | Nullable | Tham chiếu bản thiết kế 3D nếu chuyển từ thiết kế |

*(Ràng buộc `Unique(cartId, variantId)` để gộp số lượng cùng biến thể.)*

**Promotion** thuộc module `promotions`: mã giảm giá cấp cửa hàng (`SHOP`) hoặc toàn nền tảng (`PLATFORM`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh khuyến mãi |
| `code` | `String` | Unique, Not Null | Mã áp dụng |
| `scope` | `PromotionScope` | Not Null, Index | Phạm vi (`SHOP`, `PLATFORM`) |
| `shopId` | `UUID?` | FK → `Shop.id`, Nullable | Bắt buộc có khi `scope = SHOP`, rỗng khi `PLATFORM` |
| `discountType` | `DiscountType` | Not Null | Loại giảm (`FIXED_AMOUNT`, `PERCENTAGE`) |
| `discountValue` | `Int` | Not Null | Giá trị giảm (`VND` hoặc `%`) |
| `maxDiscountVnd` | `Int?` | Nullable | Mức giảm tối đa (`VND`) cho `PERCENTAGE` |
| `minOrderValueVnd` | `Int` | Default `0` | Giá trị đơn hàng tối thiểu (`VND`) |
| `usageLimit` | `Int?` | Nullable | Tổng lượt dùng tối đa |
| `usedCount` | `Int` | Default `0` | Số lượt đã sử dụng |
| `startsAt` | `DateTime` | Not Null | Thời điểm bắt đầu (UTC) |
| `endsAt` | `DateTime` | Not Null | Thời điểm kết thúc (UTC) |
| `isActive` | `Boolean` | Default `true` | Trạng thái bật/tắt |

**PromotionUsage** thuộc module `promotions`: lưu lịch sử áp dụng mã giảm giá theo lượt checkout/đơn hàng.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh lượt sử dụng |
| `promotionId` | `UUID` | FK → `Promotion.id`, Index | Mã giảm giá đã áp |
| `userId` | `UUID` | FK → `User.id`, Index | Khách hàng sử dụng |
| `orderId` | `UUID?` | FK → `Order.id`, Nullable | Đơn hàng áp dụng (hoặc lượt checkout) |
| `discountAmountVnd` | `Int` | Not Null | Số tiền đã giảm (`VND`) |

---

### 4.4. Module `orders` & `payments`

**ShippingZoneRate** thuộc module `orders`: bảng cấu hình phí vận chuyển theo khu vực (cùng tỉnh/thành, nội miền, liên miền) phục vụ tính phí cho từng đơn con.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh mức phí |
| `zoneCode` | `String` | Unique, Not Null | Mã tuyến (`SAME_PROVINCE`, `SAME_REGION`, `CROSS_REGION`) |
| `zoneName` | `String` | Not Null | Tên hiển thị tuyến vận chuyển |
| `feeVnd` | `Int` | Not Null | Phí vận chuyển cố định theo tuyến (`VND`) |
| `isActive` | `Boolean` | Default `true` | Trạng thái áp dụng |

**Order** thuộc module `orders`: đơn hàng độc lập cho từng `SELLER` sau khi tách từ lượt checkout.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh đơn hàng |
| `orderCode` | `String` | Unique, Not Null | Mã đơn hiển thị cho người dùng |
| `checkoutGroupId` | `UUID` | Index, Not Null | Mã gom các đơn con cùng 1 lượt checkout |
| `idempotencyKey` | `String` | Index, Not Null | Khóa chống tạo đơn trùng lặp theo lượt checkout (`Unique(customerId, idempotencyKey, shopId)`) |
| `customerId` | `UUID` | FK → `User.id`, Index | Khách hàng đặt mua |
| `shopId` | `UUID` | FK → `Shop.id`, Index | Cửa hàng xử lý đơn |
| `status` | `OrderStatus` | Default `PENDING_CONFIRMATION`, Index | Trạng thái giao nhận (`OrderStatus`) |
| `paymentMethod` | `PaymentMethod` | Not Null | Phương thức (`COD`, `ONLINE_SANDBOX`) |
| `isVisibleToSeller` | `Boolean` | Default `false` | `true` ngay với `COD`; chỉ bật `true` với `ONLINE_SANDBOX` sau `PAID` (`BR-ORDER-04`) |
| `shippingAddressSnapshot` | `Json` | Not Null | Bản sao địa chỉ nhận hàng tại thời điểm đặt |
| `subtotalVnd` | `Int` | Not Null | Tổng tiền hàng trước giảm giá |
| `shippingFeeVnd` | `Int` | Not Null | Phí vận chuyển của đơn con |
| `shopDiscountVnd` | `Int` | Default `0` | Giảm giá từ mã `SHOP` |
| `platformDiscountVnd` | `Int` | Default `0` | Phần giảm giá từ mã `PLATFORM` phân bổ cho đơn con |
| `totalVnd` | `Int` | Not Null | Tổng tiền phải trả của đơn con |
| `trackingCode` | `String?` | Nullable | Mã vận đơn do `SELLER` nhập thủ công |
| `carrierName` | `String?` | Nullable | Tên đơn vị vận chuyển do `SELLER` nhập |
| `deliveredAt` | `DateTime?` | Nullable | Mốc thời điểm bàn giao tới khách |
| `autoCompleteAt` | `DateTime?` | Nullable, Index | Thời điểm dự kiến tự chuyển `COMPLETED` (`deliveredAt + N ngày` hoặc sau `K` ngày kháng nghị) |
| `autoCompletePaused` | `Boolean` | Default `false` | Tạm dừng đếm `N` ngày khi có `ReturnRequest`/`Dispute` mở |

**OrderItem** thuộc module `orders`: snapshot sản phẩm, kích thước, giá bán và phần giảm giá phân bổ xuống từng món.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh dòng hàng |
| `orderId` | `UUID` | FK → `Order.id`, Index | Đơn hàng cha |
| `variantId` | `UUID` | FK → `ProductVariant.id` | Biến thể tham chiếu |
| `productNameSnapshot` | `String` | Not Null | Tên sản phẩm tại thời điểm đặt |
| `variantSnapshot` | `Json` | Not Null | Màu sắc, chất liệu, kích thước `W×D×H`, ảnh đại diện lúc đặt |
| `unitPriceVnd` | `Int` | Not Null | Đơn giá tại thời điểm đặt |
| `quantity` | `Int` | Check `>= 1` | Số lượng mua |
| `subtotalVnd` | `Int` | Not Null | `unitPriceVnd * quantity` |
| `allocatedDiscountVnd` | `Int` | Default `0` | Tổng giảm giá (`SHOP` + `PLATFORM`) phân bổ xuống dòng hàng (`BR-PROMO-04`) |

**OrderStatusHistory** thuộc module `orders`: nhật ký lịch sử chuyển trạng thái đơn hàng.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh bản ghi lịch sử |
| `orderId` | `UUID` | FK → `Order.id`, Index | Đơn hàng |
| `fromStatus` | `OrderStatus?` | Nullable | Trạng thái cũ |
| `toStatus` | `OrderStatus` | Not Null | Trạng thái mới |
| `actorId` | `UUID?` | FK → `User.id`, Nullable | Người thực hiện (`null` nếu hệ thống tự động) |
| `note` | `String?` | Nullable | Lý do hủy / ghi chú vận chuyển |
| `createdAt` | `DateTime` | Default `now()` | Thời điểm chuyển trạng thái |

**PaymentTransaction** thuộc module `payments`: giao dịch thanh toán (1 giao dịch chung cho lượt checkout `ONLINE_SANDBOX`; hoặc 1 giao dịch riêng cho từng đơn `COD`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh giao dịch |
| `paymentMethod` | `PaymentMethod` | Not Null | `COD` hoặc `ONLINE_SANDBOX` |
| `status` | `PaymentStatus` | Default `PENDING`, Index | Trạng thái thanh toán độc lập (`PaymentStatus`) |
| `amountVnd` | `Int` | Not Null | Tổng số tiền giao dịch (`VND`) |
| `refundedAmountVnd` | `Int` | Default `0` | Tổng số tiền đã hoàn |
| `providerRef` | `String?` | Unique, Nullable | Mã `PaymentIntent` / `SessionId` của Stripe |
| `expiresAt` | `DateTime?` | Nullable, Index | Thời hạn hết hạn thanh toán `ONLINE_SANDBOX` |
| `paidAt` | `DateTime?` | Nullable | Thời điểm xác nhận `PAID` |

**ProcessedWebhookEvent** thuộc module `payments`: lưu khóa sự kiện webhook đã xử lý để chống ghi nhận trùng cho mọi loại event Stripe (`payment_intent.succeeded`, `charge.refunded`...).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh bản ghi event |
| `provider` | `String` | Not Null | Cổng thanh toán (`STRIPE`) |
| `providerEventId` | `String` | Unique, Not Null | Mã sự kiện duy nhất từ webhook Stripe |
| `eventType` | `String` | Not Null | Loại sự kiện webhook |
| `processedAt` | `DateTime` | Default `now()` | Thời điểm xử lý thành công |

**PaymentTransactionOrder** thuộc module `payments`: bảng nối nhiều-nhiều giữa `PaymentTransaction` và `Order` (hỗ trợ 1 giao dịch online trả cho nhiều đơn con).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `paymentTransactionId` | `UUID` | PK/FK → `PaymentTransaction.id` | Giao dịch thanh toán |
| `orderId` | `UUID` | PK/FK → `Order.id` | Đơn hàng con được thanh toán |
| `allocatedAmountVnd` | `Int` | Not Null | Phần tiền của đơn con trong giao dịch |

**RefundRecord** thuộc module `payments`: ghi nhận từng lần hoàn tiền toàn phần hoặc một phần theo quy trình 2 bước (`BR-PAY-06`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh bản ghi hoàn tiền |
| `paymentTransactionId` | `UUID` | FK → `PaymentTransaction.id`, Index | Giao dịch gốc |
| `orderId` | `UUID` | FK → `Order.id`, Index | Đơn hàng được hoàn tiền |
| `returnRequestId` | `UUID?` | FK → `ReturnRequest.id`, Nullable | Yêu cầu trả hàng liên quan (nếu hoàn do trả hàng) |
| `method` | `RefundMethod` | Not Null | `STRIPE` hoặc `MANUAL_BANK_TRANSFER` (`COD`) |
| `status` | `RefundStatus` | Default `PENDING`, Index | Trạng thái xử lý (`PENDING`, `SUCCEEDED`, `FAILED`) |
| `amountVnd` | `Int` | Not Null | Số tiền hoàn (`VND`) |
| `reason` | `String` | Not Null | Lý do hoàn tiền |
| `providerRefundId` | `String?` | Unique, Nullable | Mã refund từ Stripe (nếu `STRIPE`) |
| `proofFileId` | `UUID?` | FK → `PrivateFile.id`, Nullable | ID tệp ảnh minh chứng chuyển khoản riêng tư (nếu `MANUAL_BANK_TRANSFER`) |
| `confirmedById` | `UUID?` | FK → `User.id`, Nullable | Người xác nhận hoàn tiền thủ công `COD` (`SELLER`/`ADMIN`) |
| `idempotencyKey` | `String` | Unique, Not Null | Khóa chống hoàn tiền trùng lặp |

---

### 4.5. Module `returns`, `disputes` & `reviews`

**ReturnRequest** thuộc module `returns`: yêu cầu trả hàng & hoàn tiền cho đơn hàng ở trạng thái `DELIVERED`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh yêu cầu trả hàng |
| `orderId` | `UUID` | FK → `Order.id`, Index | Đơn hàng liên quan |
| `customerId` | `UUID` | FK → `User.id`, Index | Khách hàng gửi yêu cầu |
| `status` | `ReturnRequestStatus` | Default `PENDING`, Index | Trạng thái xử lý (`PENDING`, `APPROVED`, `REJECTED`, `ITEM_RETURNED`, `COMPLETED`) |
| `reason` | `String` | Not Null | Lý do trả hàng |
| `evidenceFileIds` | `UUID[]` | Default `[]` | Danh sách ID `PrivateFile` ảnh minh chứng trả hàng của khách |
| `sellerNote` | `String?` | Nullable | Phản hồi/lý do từ chối của `SELLER` |
| `rejectedAt` | `DateTime?` | Nullable | Mốc tính `K` ngày để `CUSTOMER` mở tranh chấp |

**ReturnRequestItem** thuộc module `returns`: chi tiết từng món hàng và số tiền hoàn theo công thức `subtotal - allocatedDiscount`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh món trả |
| `returnRequestId` | `UUID` | FK → `ReturnRequest.id` | Yêu cầu trả hàng |
| `orderItemId` | `UUID` | FK → `OrderItem.id` | Dòng hàng trong đơn |
| `quantity` | `Int` | Check `>= 1` | Số lượng trả lại |
| `refundAmountVnd` | `Int` | Not Null | Số tiền hoàn tính cho món này (`VND`) |

**Dispute** thuộc module `disputes`: hồ sơ khiếu nại/tranh chấp do `ADMIN` giải quyết.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh tranh chấp |
| `orderId` | `UUID` | FK → `Order.id`, Index | Đơn hàng liên quan |
| `returnRequestId` | `UUID?` | Unique FK → `ReturnRequest.id`, Nullable | Yêu cầu trả hàng bị `REJECTED` (nếu xuất phát từ trả hàng) |
| `openedById` | `UUID` | FK → `User.id` | Người mở khiếu nại (`CUSTOMER`) |
| `assignedAdminId` | `UUID?` | FK → `User.id`, Nullable | `ADMIN` phụ trách |
| `status` | `DisputeStatus` | Default `OPEN`, Index | Trạng thái (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `CLOSED`) |
| `resolutionType` | `String?` | Nullable | Quyết định (`FORCE_REFUND`, `UPHOLD_SELLER`) |
| `resolutionNote` | `String?` | Nullable | Kết luận của `ADMIN` |

**DisputeEvidence** thuộc module `disputes`: bằng chứng bổ sung từ `CUSTOMER` hoặc `SELLER` trong tranh chấp.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh bằng chứng |
| `disputeId` | `UUID` | FK → `Dispute.id`, Index | Tranh chấp cha |
| `submittedById` | `UUID` | FK → `User.id` | Người nộp |
| `note` | `String` | Not Null | Giải trình |
| `fileIds` | `UUID[]` | Default `[]` | Danh sách ID `PrivateFile` bằng chứng/tài liệu đính kèm riêng tư |

**Review** thuộc module `reviews`: đánh giá sản phẩm (1–5 sao) chỉ tạo bởi khách đã có đơn `COMPLETED`.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh đánh giá |
| `productId` | `UUID` | FK → `Product.id`, Index | Sản phẩm được đánh giá |
| `orderItemId` | `UUID` | Unique FK → `OrderItem.id` | Bảo đảm mỗi lần mua chỉ đánh giá 1 lần |
| `customerId` | `UUID` | FK → `User.id` | Khách hàng đánh giá |
| `rating` | `Int` | Check `1..5` | Điểm đánh giá (1–5 sao) |
| `comment` | `String?` | Nullable | Nội dung nhận xét |
| `imageUrls` | `String[]` | Default `[]` | Hình ảnh thực tế |
| `sellerReply` | `String?` | Nullable | Phản hồi của `SELLER` (`BR-REVIEW-02`) |
| `sellerRepliedAt` | `DateTime?` | Nullable | Thời điểm `SELLER` phản hồi |
| `moderationStatus` | `ReviewModerationStatus` | Default `VISIBLE`, Index | Trạng thái kiểm duyệt (`VISIBLE`, `REPORTED`, `HIDDEN`) |

**ReviewReport** thuộc module `reviews`: báo cáo đánh giá vi phạm từ người dùng đã đăng nhập.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh báo cáo |
| `reviewId` | `UUID` | FK → `Review.id`, Index | Đánh giá bị báo cáo |
| `reporterId` | `UUID` | FK → `User.id` | Người báo cáo (`CUSTOMER` hoặc `SELLER`) |
| `reason` | `String` | Not Null | Lý do báo cáo vi phạm |
| `handledById` | `UUID?` | FK → `User.id`, Nullable | `ADMIN` xử lý |

*(Ràng buộc `Unique(reviewId, reporterId)` để mỗi tài khoản báo cáo 1 lần trên cùng đánh giá.)*

---

### 4.6. Module `rooms` & `notifications`

**RoomSpace** thuộc module `rooms`: không gian sống 3D riêng tư của `CUSTOMER` (`MANUAL_BUILDER`, `IMAGE_UPLOAD`, `GUIDED_SCAN`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh không gian sống |
| `ownerId` | `UUID` | FK → `User.id`, Index | Chủ sở hữu không gian (`BR-DATA-03`) |
| `name` | `String` | Not Null | Tên phòng (ví dụ: Phòng ngủ, Phòng khách) |
| `creationMethod` | `RoomCreationMethod` | Not Null | Phương thức tạo (`MANUAL_BUILDER`, `IMAGE_UPLOAD`, `GUIDED_SCAN`) |
| `status` | `RoomSpaceStatus` | Default `DRAFT`, Index | Trạng thái tái dựng (`RoomSpaceStatus`) |
| `lengthCm` | `Int?` | Nullable | Chiều dài thực tế đã xác nhận (`cm`) |
| `widthCm` | `Int?` | Nullable | Chiều rộng thực tế đã xác nhận (`cm`) |
| `heightCm` | `Int?` | Nullable | Chiều cao trần thực tế đã xác nhận (`cm`) |
| `structureJson` | `Json?` | Nullable | Dữ liệu tường, cửa ra vào, cửa sổ, kết cấu 3D đã tái dựng |
| `roomModel3dUrl` | `String?` | Nullable | Đường dẫn mô hình khung phòng 3D lưu lâu dài |
| `confirmedAt` | `DateTime?` | Nullable | Mốc khách hàng xác nhận kích thước (`BR-ROOM-05`) |

**ScanImage** thuộc module `rooms`: khung hình thu thập qua `GUIDED_SCAN` hoặc `IMAGE_UPLOAD` lưu tạm thời có TTL (`BR-DATA-02`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh ảnh quét |
| `roomSpaceId` | `UUID` | FK → `RoomSpace.id`, Index | Không gian sống liên quan |
| `storageKey` | `String?` | Nullable | Khóa file lưu tạm (`null` sau khi `PURGED`) |
| `status` | `ScanImageStatus` | Default `CAPTURED`, Index | Trạng thái ảnh (`CAPTURED`, `REJECTED_QUALITY`, `STORED_TEMPORARILY`, `PURGED`) |
| `qualityNote` | `String?` | Nullable | Lý do loại nếu `REJECTED_QUALITY` |
| `expiresAt` | `DateTime` | Not Null, Index | Thời hạn tự xóa `PURGED` |
| `purgedAt` | `DateTime?` | Nullable | Thời điểm đã xóa thực tế |

**RoomDesign** thuộc module `rooms`: phương án bố trí nội thất gắn với một `RoomSpace` (hỗ trợ lưu và so sánh nhiều phương án).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh phương án thiết kế |
| `roomSpaceId` | `UUID` | FK → `RoomSpace.id`, Index | Không gian sống cha |
| `name` | `String` | Not Null | Tên phương án thiết kế |
| `budgetVnd` | `Int?` | Nullable | Ngân sách mục tiêu (`VND`) |
| `stylePreference` | `String?` | Nullable | Phong cách mong muốn |
| `generatedByAi` | `Boolean` | Default `false` | Đánh dấu có dùng AI gợi ý |

**RoomDesignItem** thuộc module `rooms`: từng món đồ đặt trong bản thiết kế, phân biệt `OWNED` (chỉ kích thước) và `TO_BUY` (gắn biến thể thật).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh đồ nội thất trong thiết kế |
| `roomDesignId` | `UUID` | FK → `RoomDesign.id`, Index | Phương án thiết kế |
| `ownership` | `DesignItemOwnership` | Not Null | `OWNED` hoặc `TO_BUY` |
| `variantId` | `UUID?` | FK → `ProductVariant.id`, Nullable | Bắt buộc có khi `ownership = TO_BUY`; `null` khi `OWNED` |
| `label` | `String` | Not Null | Tên hiển thị (ví dụ: Tủ đồ hiện có) |
| `widthCm` | `Int` | Not Null | Kích thước khối (`cm`) |
| `depthCm` | `Int` | Not Null | Chiều sâu khối (`cm`) |
| `heightCm` | `Int` | Not Null | Chiều cao khối (`cm`) |
| `positionJson` | `Json` | Not Null | Tọa độ `{ x, y, z }` và góc xoay trong phòng |
| `priceSnapshotVnd` | `Int?` | Nullable | Giá lúc đặt thử để phát hiện thay đổi giá (`BR-SPATIAL-03`) |

**SampleRoomSpace** thuộc module `rooms`: không gian 3D mẫu công khai do `ADMIN` tạo để `GUEST` trải nghiệm.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh phòng mẫu |
| `name` | `String` | Not Null | Tên không gian mẫu |
| `lengthCm` | `Int` | Not Null | Chiều dài (`cm`) |
| `widthCm` | `Int` | Not Null | Chiều rộng (`cm`) |
| `heightCm` | `Int` | Not Null | Chiều cao (`cm`) |
| `presetLayoutJson` | `Json` | Not Null | Kết cấu & bố cục mẫu |
| `isActive` | `Boolean` | Default `true` | Hiển thị cho `GUEST` |

**Notification** thuộc module `notifications`: lưu thông báo trên chuông thuộc 12 mã `NotificationType` (`BR-NOTIF-01`, `BR-NOTIF-02`).

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh thông báo |
| `recipientId` | `UUID` | FK → `User.id`, Index | Người nhận thông báo |
| `type` | `NotificationType` | Not Null | Một trong 12 mã `NotificationType` |
| `title` | `String` | Not Null | Tiêu đề ngắn |
| `content` | `String` | Not Null | Nội dung chi tiết |
| `referenceType` | `String?` | Nullable | Loại đối tượng (`ORDER`, `SHOP`, `PRODUCT`, `RETURN`, `DISPUTE`) |
| `referenceId` | `UUID?` | Nullable | ID đối tượng để điều hướng khi bấm vào chuông |
| `isRead` | `Boolean` | Default `false`, Index | Trạng thái đã đọc/chưa đọc |
| `readAt` | `DateTime?` | Nullable | Thời điểm đánh dấu đã đọc |

**PrivateFile** thuộc module `storage`: lưu metadata tệp riêng tư (hồ sơ xác minh shop, bằng chứng trả hàng/tranh chấp, minh chứng chuyển khoản `COD`) để kiểm tra quyền trước khi cấp Signed URL.

| Trường | Kiểu | Ràng buộc | Ý nghĩa |
| --- | --- | --- | --- |
| `id` | `UUID` | PK | Định danh file riêng tư |
| `ownerId` | `UUID` | FK → `User.id`, Index | Người tải lên |
| `resourceType` | `String` | Not Null | Loại tài nguyên (`SHOP_VERIFICATION`, `RETURN_EVIDENCE`, `DISPUTE_EVIDENCE`, `COD_REFUND_PROOF`) |
| `resourceId` | `UUID?` | Index, Nullable | ID đối tượng nghiệp vụ gắn liền để kiểm tra quyền truy cập (có thể trống khi tải tệp trước lúc tạo bản ghi chính) |
| `storageKey` | `String` | Unique, Not Null | Đường dẫn/key lưu trong kho riêng tư |
| `mimeType` | `String` | Not Null | Định dạng file (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) |
| `sizeBytes` | `Int` | Not Null | Dung lượng file (`<= 5 MB`) |
| `createdAt` | `DateTime` | Default `now()` | Thời điểm tải lên |

## 5. Dữ liệu mẫu

- Seed tối thiểu cho môi trường dev/demo (tuyệt đối không chạy tự động đè dữ liệu production):
  - 1 tài khoản `ADMIN` đầu tiên (lưu thông tin đăng nhập mẫu ở `SETUP.md`, không ghi mật khẩu thật vào tài liệu kiến trúc).
  - Bảng `ShippingZoneRate` mặc định cho 3 tuyến (`SAME_PROVINCE`, `SAME_REGION`, `CROSS_REGION`).
  - Danh mục nội thất cơ bản (`Sofa`, `Bàn trà`, `Giường ngủ`, `Tủ quần áo`, `Bàn làm việc`, `Ghế`) và 1–2 `SampleRoomSpace` mẫu cho `GUEST` trải nghiệm.

## Chưa chốt

- Chi tiết bảng/cột vector đặc trưng (`pgvector`) phục vụ tìm kiếm sản phẩm bằng hình ảnh (Phase 2/3).
- Quyết định giữ lịch sử thiết kế hay xóa mềm khi `CUSTOMER` xóa `RoomSpace` đã từng chuyển sản phẩm vào `CartItem`/`Order` (kế thừa từ mục Chưa chốt của `business-rules.md`).
