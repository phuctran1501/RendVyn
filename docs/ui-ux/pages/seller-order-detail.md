---
status: approved
updated: 2026-12-17
route: "/seller/orders/[id]"
roles: ["SELLER"]
stories: ["US-15"]
---

# Chi tiết đơn hàng và cập nhật vận chuyển (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/orders/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng xem chi tiết snapshot đơn hàng của shop mình, xác nhận hoặc từ chối đơn kèm lý do (`PENDING_CONFIRMATION`), chuyển trạng thái chuẩn bị, nhập thông tin vận chuyển thủ công (`SHIPPING` — trừ `totalStock`), cập nhật đã giao (`DELIVERED`) hoặc giao thất bại/hoàn về kho (`DELIVERY_FAILED` → `RETURNED_TO_SELLER`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thông tin đơn, thanh toán & địa chỉ giao | Hiển thị snapshot sản phẩm, giá/giảm giá/ship, phương thức & `PaymentStatus`, địa chỉ người nhận | `GET /api/seller/orders/:id` | Chặn truy cập đơn của shop khác (`403`) |
| Khối chuyển trạng thái đơn hàng | Nút chuyển bước hợp lệ tiếp theo theo máy trạng thái `OrderStatus`, form nhập mã vận đơn thủ công (`SHIPPING`) hoặc lý do từ chối/hủy | `PATCH /api/seller/orders/:id/status` | Không bao giờ cho nhảy cóc trái `enum.md` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xác nhận đơn hàng | `CheckCircle2` | Chuyển `PENDING_CONFIRMATION → CONFIRMED` qua `PATCH /api/seller/orders/:id/status` | Chỉ hiện ở `PENDING_CONFIRMATION`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Từ chối / Hủy đơn | `XCircle` | Hộp thoại bắt buộc nhập lý do hủy, chuyển sang `CANCELLED` (nhả `reservedStock`, hoàn tiền nếu `PAID`) | Chỉ hiện ở `PENDING_CONFIRMATION`/`CONFIRMED`/`PREPARING`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Chuyển sang Đang chuẩn bị | `Package` | Chuyển `CONFIRMED → PREPARING` | Chỉ hiện ở `CONFIRMED`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Bàn giao vận chuyển (`SHIPPING`) | `Truck` | Mở form nhập tên đơn vị & mã vận đơn thủ công, chuyển `PREPARING`/`DELIVERY_FAILED` → `SHIPPING` | `disabled` + loading | `SELLER` (chủ sở hữu) |
| Cập nhật Đã giao / Giao thất bại | `MapPinCheck` / `AlertTriangle` | Chuyển `SHIPPING → DELIVERED` hoặc `DELIVERY_FAILED` | Chỉ hiện khi `SHIPPING`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Xác nhận hàng hoàn về kho (`RETURNED_TO_SELLER`) | `ArchiveRestore` | Hộp thoại xác nhận hàng đã thực tế về kho, cộng lại `totalStock` & hoàn tiền nếu `PAID` | Chỉ hiện khi `DELIVERY_FAILED`; `disabled` + loading | `SELLER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại xác nhận hủy/từ chối/hoàn kho | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton chi tiết đơn và thanh thao tác nền `surface`.
- **Rỗng:** Không áp dụng (trang chi tiết).
- **Lỗi:** `404` hiển thị *"Không tìm thấy đơn hàng."* kèm nút về `/seller/orders`; lỗi chuyển trạng thái sai (`409`) hiển thị thông báo BE.
- **Không đủ quyền:** Truy cập hoặc cập nhật đơn thuộc cửa hàng khác trả `403` và chuyển `/403` (`US-15`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Lý do từ chối / hủy đơn | Bắt buộc, `5`–`500` ký tự | *"Vui lòng nhập lý do từ chối hoặc hủy đơn."* (`BR-ORDER-09`) |
| Thông tin vận chuyển thủ công (`SHIPPING`) | Nhập tên đơn vị vận chuyển hoặc mã vận đơn khi bàn giao | *"Vui lòng nhập thông tin vận chuyển."* (`BR-ORDER-05`) |
| Nhảy bước chuyển trạng thái không hợp lệ | BE trả `409` | Hiển thị lỗi trạng thái hiện tại đã thay đổi và tự refetch đơn |

## Responsive

- **320px / 375px:** Khối thông tin và nút hành động xếp 1 cột, mỗi nút cao `>= 44px`.
- **768px / 1280px:** Sidebar trái `248px`, bố cục 2 cột chi tiết đơn và bảng thao tác.

## Tiêu chí nghiệm thu

- [ ] `SELLER` từ chối đơn ở `PENDING_CONFIRMATION` kèm lý do chuyển đơn sang `CANCELLED`, nhả `reservedStock` và kích hoạt hoàn tiền nếu `PAID` (`US-15`).
- [ ] Xác nhận hàng hoàn về kho từ `DELIVERY_FAILED → RETURNED_TO_SELLER` cộng lại đúng `totalStock` cho biến thể (`US-15`).
- [ ] `SELLER` mở hoặc cập nhật đơn của cửa hàng khác bị BE từ chối `403` (`US-15`).
