---
status: approved
updated: 2026-12-21
route: "/"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-09"]
---

# Trang chủ RENDVYN

- **Vị trí file:** `FE_RendVyn/src/app/(public)/page.tsx`
- **Ảnh thiết kế và đặc tả hiệu ứng:** [home-effects.md](../home-effects.md) cùng ảnh mẫu người dùng gửi. Ảnh dùng trong trang nằm ở `FE_RendVyn/src/assets/image/`.

## Mục đích

Giới thiệu trải nghiệm đặt thử nội thất trong phòng thật kết hợp mua sắm đa cửa hàng. Khách xem đoạn mở đầu kể bằng cuộn trang, xem sản phẩm nổi bật, đọc bốn câu hỏi trước khi mua và thử kích thước phòng của mình.

## Thành phần và chức năng

| Thành phần                          | Chức năng                                                                                                                                                          | API                                                              | Ghi chú                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Header nổi (chỉ trang chủ)          | Thanh bo tròn kiểu viên thuốc, dính trên cùng và đè lên hero. Logo kèm cây thước, menu danh mục, tìm kiếm, chuông thông báo, giỏ, tài khoản, nút "Thử trong phòng" | `GET /api/categories`, `GET /api/notifications`                  | Menu lấy 3 danh mục gốc đầu tiên và mục "Hợp với nhà bạn"; menu hiện từ `xl`. Trang khác giữ header dùng chung |
| Hero cuộn 6 cảnh                    | Phòng trống có nắng vào, đồ rơi vào chỗ kèm đường đo, đổi bảng màu, ngửa thành mặt bằng, chọn set đồ theo shop, nhãn giá từng món                                  | —                                                                | Ảnh PNG chồng lớp, không dùng 3D. Thước cảnh bên trái, nút "Bỏ qua" xuống khu sản phẩm                         |
| Lưới sản phẩm nổi bật               | Thẻ sản phẩm: ảnh, tên, giá `VND`, kích thước `cm`, tồn kho, cửa hàng, nút "Thêm vào giỏ". Hover thì thước dài và rộng chạy ra                                     | `GET /api/products?sort=popular&limit=8`, `POST /api/cart/items` | Nhấn thẻ mở `/products/[slug]`                                                                                 |
| Bốn câu hỏi trước khi xuống tiền    | 4 tab: vừa không, màu nào đi với màu nào, ai giao, có hợp với nhà mình không                                                                                       | —                                                                | Nội dung minh họa tĩnh                                                                                         |
| Khối "Phòng bạn còn trống chỗ nào?" | Ảnh phòng trống tràn ngang, tiêu đề, câu phụ và nút mở hộp thoại thử kích thước                                                                                    | —                                                                | Liền footer                                                                                                    |
| Hộp thoại thử kích thước phòng      | Nhập chiều ngang và chiều sâu (cm), mặt bằng mini vẽ lại khi gõ, báo vừa, hụt hoặc chật                                                                            | —                                                                | Tính ở FE với bộ phòng khách mẫu `360 × 235 cm`, lối đi tối thiểu `60 cm`                                      |
| Nút trợ lý góc phải dưới            | Báo "Trợ lý trò chuyện sắp có."                                                                                                                                    | —                                                                | Chưa có API chatbot                                                                                            |

## Nút và hành động

| Nút                                       | Icon                               | Hành động                                                                | Loading, disabled                        | Quyền                |
| ----------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------- | -------------------- |
| Tìm kiếm (header)                         | `Search`                           | Mở ô tìm kiếm, gửi thì sang `/products?q=<keyword>`                      | `disabled` khi rỗng hoặc quá dài         | Công khai (`GUEST`+) |
| Mục danh mục (header)                     | —                                  | Sang `/products?categoryId=<id>`                                         | Không                                    | Công khai (`GUEST`+) |
| Hợp với nhà bạn (header)                  | —                                  | Cuộn tới mục Bốn câu hỏi                                                 | Không                                    | Công khai (`GUEST`+) |
| Thử trong phòng / Thử trong phòng của bạn | `Layers` (hero), `Box` (khối cuối) | Mở hộp thoại thử kích thước phòng                                        | Không                                    | Công khai (`GUEST`+) |
| Dựng phòng của bạn (hộp thoại)            | —                                  | Sang `/rooms`, chưa đăng nhập thì guard chuyển sang đăng nhập            | Không                                    | `GUEST`+             |
| Xem không gian mẫu (hộp thoại)            | —                                  | Sang `/sample-rooms`                                                     | Không                                    | Công khai (`GUEST`+) |
| Xem sản phẩm / Bỏ qua                     | `Box` / `ArrowDown`                | Cuộn tới khu sản phẩm nổi bật                                            | Không                                    | Công khai (`GUEST`+) |
| Nhãn giá cảnh 6                           | —                                  | Sang `/products?q=<tên món>`                                             | Không                                    | Công khai (`GUEST`+) |
| Thêm vào giỏ                              | `ShoppingCart`                     | Thêm 1 sản phẩm vào giỏ; chưa đăng nhập thì báo và chuyển sang đăng nhập | Loading khi gửi, `disabled` khi hết hàng | `CUSTOMER`           |
| Xem tất cả sản phẩm                       | `ArrowRight`                       | Sang `/products`                                                         | Không                                    | Công khai (`GUEST`+) |
| Trợ lý                                    | `MessageCircle`                    | Hiện toast "Trợ lý trò chuyện sắp có."                                   | Không                                    | Công khai (`GUEST`+) |

## Hiệu ứng

Chi tiết từng cảnh theo [home-effects.md](../home-effects.md).

| Phần tử                  | Hiệu ứng                                                                         |
| ------------------------ | -------------------------------------------------------------------------------- |
| Hero                     | Tiến độ cuộn `p` từ 0 đến 5, làm mượt bằng rAF; parallax chuột xoay cả căn phòng |
| Thẻ sản phẩm khi hover   | Thước dài và rộng chạy ra; nút có vòng sáng nở từ nhỏ tới lớn                    |
| Tab Bốn câu hỏi          | Thước nhỏ chạy ra bên phải tab đang chọn                                         |
| Hộp thoại thử kích thước | Hiện bằng `translateY(40px) scale(0.96)` trong 0.5 giây, nền phía sau mờ 6px     |
| Các khối dưới hero       | `reveal` khi cuộn                                                                |

_(Khi bật giảm chuyển động: hero thay bằng bản tĩnh, bấm thước cảnh để đổi cảnh; hộp thoại chỉ đổi độ mờ.)_

## Trạng thái giao diện

- **Đang tải:** Skeleton lưới 8 thẻ sản phẩm. Menu header khi đang tải danh mục chỉ hiện "Tất cả sản phẩm" và "Hợp với nhà bạn".
- **Rỗng:** Khi chưa có sản phẩm `ACTIVE`, hiện _"Hiện chưa có sản phẩm mở bán trên sàn."_ kèm nút `Tải lại` (`RotateCcw`).
- **Lỗi:** Hiện thông báo lỗi từ Backend và nút `Thử lại` gọi lại `GET /api/products`. Lỗi danh mục thì menu giữ như lúc đang tải.
- **Không đủ quyền:** Không áp dụng (trang công khai).

## Validate và thông báo

| Trường hoặc hành động              | Điều kiện                             | Thông báo                                                                                                                                 |
| ---------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Ô tìm kiếm                         | Trim khoảng trắng, tối đa `100` ký tự | Không gửi request rỗng; quá độ dài báo lỗi ngay dưới ô                                                                                    |
| Chiều ngang, chiều sâu (hộp thoại) | Số nguyên `100` đến `2000` cm         | "Nhập từ 100 đến 2000 cm." dưới ô, ẩn dòng kết quả                                                                                        |
| Kết quả thử kích thước             | Vừa / hụt / lối đi dưới `60 cm`       | "Vừa phòng khách, còn lối đi X cm" / "Tường hụt X cm, bộ phòng khách này chưa đặt vừa." / "Vừa tường nhưng lối đi chỉ còn X cm, hơi chật" |

## Responsive

- **320px, 375px:** Header viên thuốc nhỏ (logo, tìm kiếm, giỏ, tài khoản), có thanh điều hướng dưới 5 mục. Hero chia ảnh phía trên và chữ phía dưới. Lưới sản phẩm 1 cột.
- **560px:** Lưới sản phẩm 2 cột.
- **768px (`md`):** Header hiện nút "Thử trong phòng", ẩn thanh điều hướng dưới.
- **901px:** Hero phủ kín màn, chữ đè lên ảnh.
- **1024px (`lg`):** Lưới sản phẩm 3 cột.
- **1280px (`xl`):** Header hiện menu danh mục; header rộng tối đa `1200px`, nội dung dưới container tối đa `1280px`.

## Tiêu chí nghiệm thu

- [ ] Truy cập `/` khi chưa đăng nhập thấy hero 6 cảnh, lưới sản phẩm `ACTIVE`, mục Bốn câu hỏi và khối thử kích thước phòng.
- [ ] Nhập từ khóa ở ô tìm kiếm trên header điều hướng đúng sang `/products?q=...`.
- [ ] Mọi nút "Thử trong phòng" mở hộp thoại; nhập `420 × 320` báo "Vừa phòng khách, còn lối đi 85 cm".
- [ ] Thử ở `320px`, `375px`, `768px`, `1280px` không tràn ngang, console không có lỗi.
- [ ] Người dùng có quyền `SELLER` khi mở menu tài khoản thấy lối vào `/seller`.
