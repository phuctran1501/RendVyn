---
status: approved
updated: 2026-12-17
route: "/products"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-09"]
---

# Danh sách, tìm kiếm và lọc sản phẩm

- **Vị trí file:** `FE_RendVyn/src/app/(public)/products/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép người dùng tìm kiếm (FTS/`pg_trgm`), lọc theo danh mục, thương hiệu, khoảng giá, kích thước, sắp xếp, phân trang và chọn sản phẩm đưa vào danh sách so sánh (kèm tìm kiếm bằng hình ảnh ở `P2`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh tìm kiếm & nút tìm bằng ảnh (`P2`) | Nhập từ khóa hoặc tải ảnh tìm sản phẩm tương đồng | `GET /api/products`, `POST /api/products/image-search` | `image-search` đánh dấu nhãn P2 |
| Bộ lọc (Sidebar / Drawer mobile) | Lọc theo danh mục, thương hiệu, khoảng giá `VND`, kích thước tối đa (`D×R×C`) | `GET /api/categories`, `GET /api/brands`, `GET /api/products` | Đồng bộ query params lên URL |
| Thanh sắp xếp & tổng kết quả | Sắp xếp mới nhất, giá tăng/giảm, đánh giá cao; chọn chip lọc đang áp dụng | `GET /api/products` | Hiển thị số sản phẩm tìm thấy |
| Lưới thẻ sản phẩm & phân trang | Ảnh, tên `line-clamp-2`, giá `VND`, kích thước `cm`, cửa hàng, nút thêm yêu thích & chọn so sánh | `GET /api/products`, `POST /api/users/me/wishlist` | Chỉ hiện sản phẩm `ACTIVE` từ shop `APPROVED` |
| Thanh nổi so sánh (khi chọn `>= 2` SP) | Giữ tối đa `4` sản phẩm chọn so sánh, bấm sang `/products/compare` | — | Lưu tạm state/query `?ids=...` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Áp dụng bộ lọc | `SlidersHorizontal` | Cập nhật URL query và gọi lại `GET /api/products` | `disabled` khi đang fetch | Công khai (`GUEST`+) |
| Xóa bộ lọc | `X` | Đặt lại toàn bộ filter về mặc định | Ẩn khi không có filter | Công khai (`GUEST`+) |
| Lưu yêu thích | `Heart` | Thêm/bỏ khỏi wishlist; nếu chưa đăng nhập chuyển `/login` | `disabled` khi mutation chạy | `CUSTOMER` (khách bấm mở nhắc đăng nhập) |
| Chọn so sánh | `Scale` | Thêm/bỏ sản phẩm vào thanh so sánh (`<= 4` món) | `disabled` nếu đã đủ 4 món khác | Công khai (`GUEST`+) |
| So sánh ngay | `ArrowRight` | Chuyển tới `/products/compare?ids=...` | `disabled` nếu chọn `< 2` món | Công khai (`GUEST`+) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Panel bộ lọc trên mobile | `slide-panel` |
| Thẻ sản phẩm khi hover | `lift` |
| Chip lọc / dropdown sắp xếp | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton lưới thẻ sản phẩm giữ tỷ lệ ảnh và thanh tên/giá trên nền `surface`.
- **Rỗng:** Hiển thị icon `Search`, câu *"Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại."* và nút `Xóa tất cả bộ lọc`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Nếu khách chưa đăng nhập bấm yêu thích (hoặc API trả `401`), hiển thị gợi ý đăng nhập và chuyển `/login?redirect=/products`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Khoảng giá `minPrice` / `maxPrice` | Số nguyên `>= 0`, `minPrice <= maxPrice` | Lỗi inline `400`: *"Giá tối thiểu không được lớn hơn giá tối đa."* |
| Tìm kiếm bằng ảnh (`P2`) | Ảnh `JPEG`/`PNG`/`WebP`, `<= 5 MB` | Quá dung lượng/sai định dạng báo lỗi `400`/`413` trước khi gửi |
| Thêm yêu thích khi chưa đăng nhập | `401 Unauthorized` | Chuyển `/login?redirect=/products` |

## Responsive

- **320px:** 1 cột (hoặc 2 cột nếu giá không vỡ), nút mở ngăn kéo bộ lọc ở đầu trang, có thanh điều hướng dưới 5 mục.
- **375px:** Lưới sản phẩm 2 cột, bộ lọc mở dạng `slide-panel`, padding `16px`.
- **768px (`md`):** Lưới 3 cột, padding `24px`.
- **1280px (`xl`):** Sidebar bộ lọc cố định bên trái + lưới sản phẩm 4 cột trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Tìm kiếm từ khóa hoặc lọc theo danh mục/khoảng giá cập nhật đúng danh sách phân trang `data.items` và `data.pagination`.
- [ ] Chọn 2 sản phẩm và bấm `So sánh ngay` mở đúng `/products/compare?ids=...`.
- [ ] Khách chưa đăng nhập bấm nút yêu thích bị chặn (hoặc dẫn sang `/login`), không thêm được vào wishlist.
- [ ] Không tràn ngang ở `320px`, lưới `2/3/4` cột đúng ở `375px`/`768px`/`1280px`.
