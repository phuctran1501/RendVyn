---
status: approved
updated: 2026-12-17
route: "/"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-09"]
---

# Trang chủ RENDVYN

- **Vị trí file:** `FE_RendVyn/src/app/(public)/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Giới thiệu trải nghiệm không gian sống 3D kết hợp mua sắm nội thất đa cửa hàng, giúp khách truy cập khám phá nhanh sản phẩm nổi bật, danh mục chính và lối vào không gian 3D mẫu hoặc phòng 3D cá nhân.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh tìm kiếm & điều hướng đầu trang | Tìm sản phẩm theo từ khóa, mở danh mục, giỏ hàng, thông báo (khi đã đăng nhập) | `GET /api/categories`, `GET /api/notifications` | Header dùng chung khu mua hàng |
| Hero trải nghiệm không gian 3D | Hiển thị ảnh tĩnh chất liệu thật trước, nạp cảnh 3D mẫu kèm nút "Bỏ qua" | `GET /api/sample-rooms` | Ưu tiên giữ `LCP < 2.5s`, bản nhẹ hơn trên mobile |
| Dải danh mục nổi bật | Lọc nhanh sang danh sách sản phẩm theo danh mục | `GET /api/categories` | Tối đa 8 danh mục gốc |
| Lưới sản phẩm nổi bật | Hiển thị thẻ sản phẩm (ảnh, tên `line-clamp-2`, giá `VND`, đường kích thước `cm`, cửa hàng) | `GET /api/products?sort=popular&limit=8` | Nhấn thẻ mở `/products/[slug]` |
| Khối giới thiệu Spatial Commerce | Dẫn sang `/sample-rooms` (khách) hoặc `/rooms` (đã đăng nhập) | — | Nêu rõ không bắt buộc dùng 3D mới mua được |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tìm kiếm | `Search` | Điều hướng sang `/products?q=<keyword>` | `disabled` khi rỗng toàn khoảng trắng | Công khai (`GUEST`+) |
| Khám phá không gian 3D mẫu | `Box` | Điều hướng sang `/sample-rooms` | Không | Công khai (`GUEST`+) |
| Tạo phòng 3D của tôi | `Layers` | Điều hướng sang `/rooms` (nếu chưa đăng nhập sang `/login?redirect=/rooms`) | Không | `GUEST`+ |
| Bỏ qua / Xem ảnh tĩnh | `ArrowRight` | Bỏ qua tải cảnh 3D hero để xem nhanh sản phẩm bên dưới | Không | Công khai (`GUEST`+) |
| Xem tất cả sản phẩm | `ArrowRight` | Điều hướng sang `/products` | Không | Công khai (`GUEST`+) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Dropdown danh mục / menu tài khoản | `fade` |
| Thẻ sản phẩm nổi bật khi hover | `lift` |
| Các khối nội dung hiện ra khi cuộn | `reveal` |
| Cảnh giới thiệu không gian ở Hero | `scene` |

*(Khi bật giảm chuyển động hệ điều hành: `reveal` và `scene` thay bằng ảnh tĩnh, `fade` và `lift` chỉ đổi độ mờ.)*

## Trạng thái giao diện

- **Đang tải:** Skeleton cho hero (giữ tỷ lệ), dải danh mục (8 ô) và lưới 8 thẻ sản phẩm trên nền `surface`.
- **Rỗng:** Khi chưa có sản phẩm nào `ACTIVE`, hiển thị thông báo *"Hiện chưa có sản phẩm mở bán trên sàn."* kèm nút `Tải lại` (`RotateCcw`).
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại` gọi refetch `GET /api/products`.
- **Không đủ quyền:** Không áp dụng (trang công khai).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Ô tìm kiếm | Trim khoảng trắng, tối đa `100` ký tự | Không gửi request rỗng; quá độ dài hiển thị lỗi inline ngay dưới ô |
| Tải cảnh 3D hero lỗi | Lỗi mạng hoặc thiết bị yếu | Giữ ảnh tĩnh nền `surface` kèm nút xem danh mục sản phẩm |

## Responsive

- **320px:** 1 cột (hoặc 2 cột cho thẻ sản phẩm nếu tên + giá không vỡ); hiển thị thanh điều hướng dưới 5 mục.
- **375px:** Hero thu gọn chiều cao, lưới sản phẩm 2 cột, padding ngang `16px`, có thanh điều hướng dưới 5 mục.
- **768px (`md`):** Lưới sản phẩm 3 cột, padding ngang `24px`.
- **1280px (`xl`):** Hero tràn màn hình, phần nội dung dưới container tối đa `1280px`, lưới sản phẩm 4 cột, padding ngang `32px`.

## Tiêu chí nghiệm thu

- [ ] Truy cập `/` khi chưa đăng nhập thấy ảnh/cảnh hero, danh mục và lưới sản phẩm `ACTIVE` phân trang.
- [ ] Nhập từ khóa ở thanh tìm kiếm và nhấn tìm điều hướng đúng sang `/products?q=...`.
- [ ] Thử ở `320px`, `375px`, `768px`, `1280px` không tràn ngang, console không có lỗi.
- [ ] Người dùng có quyền `SELLER` khi mở menu tài khoản thấy lối vào `/seller`.
