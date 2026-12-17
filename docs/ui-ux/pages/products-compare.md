---
status: approved
updated: 2026-12-17
route: "/products/compare"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-09"]
---

# So sánh sản phẩm

- **Vị trí file:** `FE_RendVyn/src/app/(public)/products/compare/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Giúp người dùng đặt cạnh nhau `2` đến `4` sản phẩm nội thất để đối chiếu trực tiếp giá bán, kích thước (`D × R × C` cm), chất liệu, màu sắc biến thể, cửa hàng bán, điểm đánh giá và tồn kho khả dụng.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bảng so sánh theo thuộc tính | Hiển thị song song tối đa 4 sản phẩm theo từng hàng thông số | `GET /api/products/compare?ids=...` | Làm nổi bật thông số kích thước (`accent-strong`) |
| Nút thêm / bớt sản phẩm so sánh | Bỏ 1 sản phẩm khỏi URL `?ids=` hoặc chọn thêm sản phẩm khác | `GET /api/products` (modal tìm nhanh) | Đồng bộ query `?ids=` |
| Thao tác mua nhanh | Mở chi tiết `/products/[slug]` hoặc thêm biến thể mặc định vào giỏ | `POST /api/cart/items` | Chỉ hiển thị nút thêm giỏ cho `CUSTOMER` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xóa khỏi so sánh | `X` | Bỏ `productId` tương ứng khỏi danh sách URL `?ids=` | Không | Công khai (`GUEST`+) |
| Thêm sản phẩm so sánh | `Plus` | Mở hộp thoại chọn sản phẩm `ACTIVE` khi chưa đủ `4` món | `disabled` khi đã đủ `4` sản phẩm | Công khai (`GUEST`+) |
| Xem chi tiết | `ExternalLink` | Điều hướng tới `/products/[slug]` | Không | Công khai (`GUEST`+) |
| Thêm vào giỏ | `ShoppingCart` | Gửi biến thể đang chọn vào giỏ (`BR-INV-02`) | `disabled` + loading khi gửi hoặc hết hàng | `CUSTOMER` (khách dẫn `/login`) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại chọn thêm sản phẩm | `fade` |
| Phản hồi thêm vào giỏ | `added` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 3–4 cột đều nhau trên nền `surface`.
- **Rỗng:** Khi không có `ids` hoặc `< 2` sản phẩm hợp lệ, hiển thị câu *"Hãy chọn ít nhất 2 sản phẩm để so sánh kích thước và giá bán."* kèm nút `Chọn sản phẩm ngay` dẫn tới `/products`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Khi `SELLER` tự thêm sản phẩm của shop mình (`403`), hiển thị toast thông báo theo `BR-ORDER-12`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Số lượng sản phẩm query `ids` | Từ `2` đến `4` UUID hợp lệ | Sai định dạng hoặc `> 4` nhận `400` từ BE và hiển thị thông báo rõ |
| Sản phẩm hết hàng hoặc ngừng bán | `availableStock === 0` | Vô hiệu hóa nút thêm giỏ, hiển thị nhãn *"Hết hàng"* |

## Responsive

- **320px / 375px:** Cột tiêu chí cố định bên trái (hoặc xếp thẻ so sánh cuộn ngang trong khung riêng, không làm cả trang cuộn ngang), hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Hiển thị bảng so sánh đủ 2–4 cột trên container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Mở `/products/compare?ids=<id1>,<id2>` hiển thị đúng giá, kích thước `cm`, biến thể và tình trạng tồn kho của từng sản phẩm.
- [ ] Xóa bớt sản phẩm cập nhật URL và danh sách; chọn quá 4 sản phẩm bị chặn.
- [ ] Bảng so sánh rộng trên `320px`/`375px` chỉ cuộn ngang trong khung bảng, cả trang không tràn ngang.
