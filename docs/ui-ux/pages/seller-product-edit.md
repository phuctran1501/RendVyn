---
status: approved
updated: 2026-12-17
route: "/seller/products/[id]"
roles: ["SELLER"]
stories: ["US-08", "US-17"]
---

# Sửa sản phẩm, biến thể và phản hồi đánh giá (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/products/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng chỉnh sửa thông tin sản phẩm, cập nhật nhanh giá/tồn kho/trạng thái từng biến thể (không làm ẩn sản phẩm đang `ACTIVE`), gửi duyệt lại khi sửa ảnh/mô hình 3D/kích thước hoặc sau `REJECTED`, và xem/phản hồi hoặc báo cáo vi phạm đối với đánh giá của sản phẩm đó. *(Chuyển chế độ **chỉ xem** khi cửa hàng bị `SUSPENDED`.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Tab 1: Thông tin chung & Media 3D | Xem/sửa tên, mô tả, kích thước, ảnh và file 3D | `GET /api/seller/products/:id`, `PATCH /api/seller/products/:id`, `POST /api/storage/public-images` | Cảnh báo rõ trước khi lưu nếu sửa ảnh/3D/kích thước sẽ chuyển `PENDING_REVIEW` |
| Tab 2: Biến thể & Tồn kho | Cập nhật giá `VND`, `totalStock`, `ProductVariantStatus` từng biến thể | `PATCH /api/seller/products/:id/variants/:variantId` | Sửa giá/tồn kho giữ nguyên `ACTIVE` (`BR-CATALOG-06`) |
| Tab 3: Đánh giá sản phẩm | Xem danh sách đánh giá khách hàng, tạo/sửa phản hồi của shop, báo cáo đánh giá vi phạm | `GET /api/products/:productId/reviews`, `POST /api/reviews/:id/reply`, `POST /api/reviews/:id/report` | `SELLER` không được sửa/xóa nội dung đánh giá của khách |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lưu thông tin sản phẩm | `Save` | Gọi `PATCH /api/seller/products/:id` (có hộp thoại nhắc nếu chạm ảnh/3D/kích thước) | `disabled` + loading khi gửi hoặc shop `SUSPENDED` | `SELLER` (chủ sở hữu) |
| Lưu biến thể (giá / tồn kho) | `Check` | Gọi `PATCH /api/seller/products/:id/variants/:variantId` | `disabled` + loading khi gửi hoặc shop `SUSPENDED` | `SELLER` (chủ sở hữu) |
| Gửi / Cập nhật phản hồi đánh giá | `MessageSquareReply` | Gọi `POST /api/reviews/:id/reply` | `disabled` + loading khi gửi hoặc shop `SUSPENDED` | `SELLER` (chủ shop của SP) |
| Báo cáo đánh giá vi phạm | `Flag` | Mở modal nhập lý do báo cáo, gọi `POST /api/reviews/:id/report` | `disabled` + loading khi gửi | `SELLER` (đã đăng nhập) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển tab & hộp thoại cảnh báo duyệt lại | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 3 tab và form sản phẩm nền `surface`.
- **Rỗng:** Ở Tab Đánh giá khi chưa có đánh giá nào, hiển thị *"Sản phẩm này chưa có đánh giá nào từ khách hàng."*
- **Lỗi:** `404` hiển thị *"Không tìm thấy sản phẩm."* kèm nút về `/seller/products`; lỗi khác hiện nút `Thử lại`.
- **Không đủ quyền:** Sửa sản phẩm thuộc cửa hàng khác trả `403` và chuyển `/403` (`US-08`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Shop đang `SUSPENDED` | `ShopApprovalStatus === SUSPENDED` | Hiện banner chế độ **chỉ xem** và vô hiệu hóa mọi nút lưu/cập nhật/tạo phản hồi |
| Giảm `totalStock` nhỏ hơn `reservedStock` | BE trả `409` | *"Tổng tồn kho không thể nhỏ hơn số lượng đang giữ chỗ cho đơn chờ."* |
| Nội dung phản hồi đánh giá | `5`–`500` ký tự | *"Nội dung phản hồi cần từ 5 đến 500 ký tự."* |

## Responsive

- **320px / 375px:** Thanh 3 tab cuộn ngang gọn, form và thẻ biến thể xếp 1 cột.
- **768px / 1280px:** Sidebar trái `248px`, bảng biến thể và khu tab hiển thị đầy đủ chiều ngang.

## Tiêu chí nghiệm thu

- [ ] Cập nhật giá bán hoặc `totalStock` của biến thể giữ nguyên trạng thái `ACTIVE` của sản phẩm (`US-08`).
- [ ] Sửa hình ảnh, mô hình 3D hoặc kích thước chuyển sản phẩm từ `ACTIVE` về `PENDING_REVIEW`.
- [ ] `SELLER` chỉ tạo/sửa phản hồi của mình và báo cáo đánh giá vi phạm, không thể sửa đánh giá của khách (`US-17`).
- [ ] Mở `/seller/products/[id]` thuộc shop khác bị BE từ chối `403` (`US-08`).
