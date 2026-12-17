---
status: approved
updated: 2026-12-17
route: "/admin/disputes/[id]"
roles: ["ADMIN"]
stories: ["US-18"]
---

# Chi tiết và ra quyết định tranh chấp (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/disputes/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên xem toàn bộ bằng chứng của khách hàng và nhà bán hàng (qua Signed URL `PrivateFile`), tiếp nhận xem xét (`OPEN → UNDER_REVIEW`), ra quyết định cuối (`RESOLVED`: ép hoàn tiền cho khách hàng kèm nhập kho nếu có trả hàng, hoặc giữ nguyên quyết định từ chối của `SELLER`) và đóng hồ sơ (`CLOSED`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Chi tiết đơn, yêu cầu trả hàng & bằng chứng 2 bên | Hiển thị đầy đủ bằng chứng từ khách & shop (Signed URL `PrivateFile`) | `GET /api/disputes/:id`, `GET /api/storage/private-files/:id` | Kiểm tra quyền `ADMIN` ở BE |
| Bảng điều phối trạng thái & Quyết định cuối | Tiếp nhận (`UNDER_REVIEW`), ra quyết định (`RESOLVED`) kèm lựa chọn phương án hoàn tiền hay giữ quyết định shop, đóng hồ sơ (`CLOSED`) | `PATCH /api/admin/disputes/:id/status`, `PATCH /api/admin/disputes/:id/resolve` | Quyết định `RESOLVED` kích hoạt `RefundRecord` nếu chấp thuận hoàn tiền (`BR-AUTH-02`) |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tiếp nhận xử lý (`UNDER_REVIEW`) | `Eye` | Gọi `PATCH /api/admin/disputes/:id/status` chuyển `OPEN → UNDER_REVIEW` | Chỉ hiện khi `OPEN`; `disabled` + loading | `ADMIN` |
| Ra quyết định cuối (`RESOLVED`) | `Gavel` | Modal xác nhận rõ quyết định (chấp thuận hoàn tiền hoặc giữ quyết định `SELLER`) + lý do, gọi `PATCH /api/admin/disputes/:id/resolve` | Chỉ hiện khi `UNDER_REVIEW`; `disabled` + loading | `ADMIN` |
| Đóng hồ sơ (`CLOSED`) | `Archive` | Hộp thoại xác nhận, gọi `PATCH /api/admin/disputes/:id/status` chuyển `CLOSED` | Chỉ hiện khi chưa `CLOSED`; `disabled` + loading | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Modal ra quyết định / đóng hồ sơ | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton hồ sơ tranh chấp và dòng bằng chứng nền `surface`.
- **Rỗng:** Không áp dụng (trang chi tiết).
- **Lỗi:** `404` hiển thị *"Không tìm thấy hồ sơ tranh chấp."* kèm nút về `/admin/disputes`; lỗi chuyển bước sai (`409`) hiển thị rõ từ BE.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Lý do / ghi chú quyết định `RESOLVED` | Bắt buộc, `10`–`1000` ký tự và chọn rõ kết quả phân xử | *"Vui lòng chọn kết quả phân xử và nhập lý do tối thiểu 10 ký tự."* |
| Đóng hồ sơ đã `CLOSED` | BE trả `409` | Khóa nút hành động khi đã `CLOSED` |

## Responsive

- **320px / 375px:** Khối thông tin, bằng chứng và khung quyết định xếp 1 cột gọn gàng.
- **768px / 1280px:** Sidebar trái `248px`, bố cục 2 cột (diễn biến & bằng chứng trái, khung ra quyết định phải).

## Tiêu chí nghiệm thu

- [ ] `ADMIN` tiếp nhận `OPEN → UNDER_REVIEW` rồi ra quyết định `RESOLVED` chấp thuận hoàn tiền, hệ thống kích hoạt hoàn tiền theo quyết định, gửi `DISPUTE_UPDATED` cho `CUSTOMER` và `SELLER` rồi đóng hồ sơ `CLOSED` (`US-18`).
- [ ] `CUSTOMER` hoặc `SELLER` cố gọi endpoint phân xử `/api/admin/disputes/:id/resolve` bị BE chặn `403` (`US-18`).
