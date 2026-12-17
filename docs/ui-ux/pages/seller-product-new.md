---
status: approved
updated: 2026-12-17
route: "/seller/products/new"
roles: ["SELLER"]
stories: ["US-08"]
---

# Tạo sản phẩm mới và mô hình 3D (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/products/new/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng có cửa hàng `APPROVED` tạo sản phẩm mới kèm danh mục/thương hiệu, kích thước thực tế (`cm`), ảnh sản phẩm (`<= 5 MB`), tệp mô hình 3D dùng chung (`.glb`/`.gltf`) và danh sách biến thể (màu sắc, chất liệu, kích thước, giá bán `VND`, `totalStock`) để gửi `ADMIN` duyệt (`PENDING_REVIEW`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thông tin cơ bản & Danh mục | Tên SP, mô tả, chọn danh mục, chọn thương hiệu, kích thước chuẩn (`D×R×C cm`) | `GET /api/categories`, `GET /api/brands` | Kích thước là số dương `cm` |
| Hình ảnh & Mô hình 3D | Tải nhiều ảnh công khai và gắn tệp mô hình 3D dùng chung theo sản phẩm (`BR-CATALOG-02`) | `POST /api/storage/public-images` | Kiểm tra dung lượng ảnh `<= 5 MB` |
| Bảng biến thể (`ProductVariant`) | Thêm/xóa biến thể gồm màu sắc, chất liệu, kích thước, SKU, giá bán `VND`, tồn kho `totalStock` | `POST /api/seller/products` | Ít nhất 1 biến thể `ACTIVE` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tải ảnh sản phẩm | `Upload` | Gọi `POST /api/storage/public-images` nhận URL ảnh | `disabled` + loading khi upload | `SELLER` (shop `APPROVED`) |
| Thêm biến thể | `Plus` | Thêm dòng biến thể mới vào form | Không | `SELLER` |
| Xóa dòng biến thể | `Trash2` | Bỏ biến thể khỏi form | `disabled` nếu chỉ còn 1 biến thể | `SELLER` |
| Gửi duyệt sản phẩm | `Send` | Validate form & gọi `POST /api/seller/products`, chuyển `/seller/products` | `disabled` + loading khi gửi hoặc shop `SUSPENDED` | `SELLER` (shop `APPROVED`) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Thêm/xóa dòng biến thể & thông báo lỗi | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton form tạo sản phẩm trên nền `surface` (nạp danh mục/thương hiệu).
- **Rỗng:** Form sẵn có 1 dòng biến thể mặc định để điền ngay.
- **Lỗi:** Nếu cửa hàng đang `PENDING_APPROVAL` hoặc `SUSPENDED`, BE chặn `403` và hiển thị thông báo không được phép đăng bán (`US-07`).
- **Không đủ quyền:** Thiếu `SELLER` chuyển `/403`; shop chưa `APPROVED` khóa submit (`403`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `name`, `categoryId` | Bắt buộc | *"Vui lòng nhập tên và chọn danh mục sản phẩm."* |
| Kích thước (`lengthCm`, `widthCm`, `heightCm`) | Số dương `> 0` khớp thông số mô hình 3D | *"Kích thước thực tế phải lớn hơn 0 cm."* |
| Biến thể (`price`, `totalStock`) | Giá nguyên `> 0 VND`, `totalStock >= 0`, ít nhất 1 biến thể | *"Giá bán phải lớn hơn 0 và tồn kho không âm."* |
| Upload ảnh | `JPEG`/`PNG`/`WebP`, `<= 5 MB` | Báo lỗi `400`/`413` ngay khi chọn file sai |

## Responsive

- **320px / 375px:** Form 1 cột xếp dọc, các ô biến thể xếp dạng từng thẻ để không chật ở `320px`.
- **768px / 1280px:** Sidebar trái `248px`, bảng biến thể nằm ngang rõ ràng.

## Tiêu chí nghiệm thu

- [ ] `SELLER` có shop `APPROVED` tạo sản phẩm + biến thể + mô hình 3D lưu ở trạng thái `PENDING_REVIEW` (`201`) (`US-08`).
- [ ] Shop đang `PENDING_APPROVAL` hoặc `SUSPENDED` gửi yêu cầu tạo sản phẩm bị BE từ chối `403` (`US-07`).
- [ ] Không bắt buộc mỗi biến thể màu sắc/chất liệu phải upload lại một file 3D riêng (`BR-CATALOG-02`).
