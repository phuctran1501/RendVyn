---
status: approved
updated: 2026-12-17
route: "/seller/returns"
roles: ["SELLER"]
stories: ["US-13", "US-15"]
---

# Xử lý trả hàng và hoàn tiền COD (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/returns/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng xem danh sách yêu cầu trả hàng từ khách hàng, chấp thuận hoặc từ chối kèm lý do trong hạn `3 ngày`, xác nhận đã thực tế nhận hàng trả về kho (`ITEM_RETURNED` → cộng lại `totalStock` và kích hoạt hoàn tiền), và tải ảnh minh chứng chuyển khoản thủ công đối với các đơn `COD` đã `PAID`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách yêu cầu trả hàng | Mã yêu cầu, đơn hàng, món hàng, số tiền hoàn (`subtotal - allocatedDiscount`), ảnh bằng chứng của khách (Signed URL), `ReturnRequestStatus`, trạng thái `RefundRecord` | `GET /api/seller/returns`, `GET /api/storage/private-files/:id` | Cảnh báo hạn phản hồi `3 ngày` (`BR-ORDER-12`) |
| Hộp thoại xử lý & xác nhận hoàn tiền `COD` | Chấp thuận, từ chối (nhập lý do), xác nhận nhận hàng hoàn về kho, hoặc tải ảnh minh chứng chuyển khoản `MANUAL_BANK_TRANSFER` | `PATCH /api/seller/returns/:id/approve`, `PATCH /api/seller/returns/:id/reject`, `PATCH /api/seller/returns/:id/confirm-received`, `POST /api/storage/private-files`, `POST /api/seller/refunds/:id/confirm-cod` | Ảnh minh chứng bắt buộc dùng `PrivateFile` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Chấp thuận trả hàng | `Check` | Hộp thoại xác nhận, gọi `PATCH /api/seller/returns/:id/approve` | Chỉ hiện khi `PENDING`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Từ chối trả hàng | `X` | Modal bắt buộc nhập lý do, gọi `PATCH /api/seller/returns/:id/reject` | Chỉ hiện khi `PENDING`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Xác nhận đã nhận hàng hoàn về kho | `ArchiveRestore` | Hộp thoại xác nhận cộng lại `totalStock` & tạo/kích hoạt `RefundRecord`, gọi `PATCH /api/seller/returns/:id/confirm-received` | Chỉ hiện khi `APPROVED`; `disabled` + loading | `SELLER` (chủ sở hữu) |
| Xác nhận hoàn tiền COD (kèm minh chứng) | `Banknote` | Tải ảnh minh chứng riêng tư (`PrivateFile`) rồi gọi `POST /api/seller/refunds/:id/confirm-cod` | Chỉ hiện khi `RefundMethod === MANUAL_BANK_TRANSFER` & `PENDING`; `disabled` + loading | `SELLER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại từ chối / xác nhận hoàn kho / tải minh chứng COD | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton danh sách 4 yêu cầu trả hàng nền `surface`.
- **Rỗng:** Hiển thị icon `RotateCcw` (24px), câu *"Cửa hàng chưa có yêu cầu trả hàng nào."* và nút `Xem đơn hàng cửa hàng` tới `/seller/orders`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `SELLER` chuyển `/403`; thao tác đơn shop khác bị BE chặn `403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Lý do từ chối trả hàng | Bắt buộc, `10`–`500` ký tự | *"Vui lòng nhập rõ lý do từ chối (tối thiểu 10 ký tự)."* |
| Ảnh minh chứng chuyển khoản `COD` | Bắt buộc ít nhất 1 file `<= 5 MB` qua `private-files` | *"Vui lòng tải ảnh minh chứng chuyển khoản trước khi xác nhận."* (`US-13`) |

## Responsive

- **320px / 375px:** Thẻ yêu cầu xếp 1 cột, các nút thao tác cao `>= 44px`, bảng có khung cuộn ngang riêng.
- **768px / 1280px:** Sidebar trái `248px`, bảng/thẻ hiển thị đầy đủ thông tin và minh chứng.

## Tiêu chí nghiệm thu

- [ ] Xác nhận hàng hoàn về kho chuyển `ITEM_RETURNED`, cộng lại `totalStock` đúng số lượng trả và tạo/kích hoạt hoàn tiền (`US-15`).
- [ ] Với đơn `COD` đã `PAID`, tải ảnh minh chứng riêng tư (`PrivateFile`) và xác nhận hoàn tiền thành công chuyển `RefundRecord` sang `SUCCEEDED` và `ReturnRequest` sang `COMPLETED` (`US-13`).
- [ ] Từ chối yêu cầu trả hàng mở quyền khiếu nại tranh chấp cho `CUSTOMER` trong `K=3 ngày`.
