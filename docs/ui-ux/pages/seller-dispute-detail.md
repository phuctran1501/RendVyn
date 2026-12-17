---
status: approved
updated: 2026-12-17
route: "/seller/disputes/[id]"
roles: ["SELLER"]
stories: ["US-18"]
---

# Chi tiết tranh chấp và giải trình cửa hàng (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/disputes/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng xem đầy đủ nội dung khiếu nại và bằng chứng của khách hàng (qua Signed URL `PrivateFile`), xem quyết định của `ADMIN`, và gửi giải trình/bằng chứng phản hồi khi hồ sơ đang `OPEN` hoặc `UNDER_REVIEW`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Chi tiết hồ sơ & quyết định `ADMIN` | Trạng thái `DisputeStatus`, liên kết đơn hàng, kết quả xử lý của `ADMIN` | `GET /api/disputes/:id` | BE kiểm tra shop liên quan |
| Dòng thời gian bằng chứng | Xem ảnh/bằng chứng từ cả hai phía qua Signed URL ngắn hạn | `GET /api/storage/private-files/:id` | Không lưu URL công khai |
| Form nộp giải trình & bằng chứng | Nhập giải trình phía cửa hàng, tải ảnh đóng gói/giao nhận qua `PrivateFile` | `POST /api/storage/private-files`, `POST /api/disputes/:id/evidences` | Khóa khi `RESOLVED`/`CLOSED` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Đính kèm bằng chứng | `Paperclip` | Gọi `POST /api/storage/private-files` | `disabled` + loading khi đang upload | `SELLER` (bên liên quan) |
| Gửi giải trình | `Send` | Gọi `POST /api/disputes/:id/evidences` và refetch chi tiết | Ẩn hoặc `disabled` khi `RESOLVED`/`CLOSED`; loading khi gửi | `SELLER` (bên liên quan) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Cập nhật dòng bằng chứng | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton thông tin tranh chấp và dòng bằng chứng nền `surface`.
- **Rỗng:** Ở mục giải trình phụ, nếu shop chưa gửi gì hiển thị *"Cửa hàng chưa gửi giải trình bổ sung cho hồ sơ này."*
- **Lỗi:** `404` hiển thị *"Không tìm thấy hồ sơ tranh chấp."* kèm nút về `/seller/disputes`; lỗi khác hiện nút `Thử lại`.
- **Không đủ quyền:** Xem hoặc nộp bằng chứng cho tranh chấp của shop khác bị BE chặn `403` và chuyển `/403` (`US-18`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Nội dung giải trình | Bắt buộc, `10`–`1000` ký tự | *"Vui lòng nhập giải trình ít nhất 10 ký tự."* |
| File bằng chứng | `JPEG`/`PNG`/`WebP`, `<= 5 MB` | Báo lỗi `400`/`413` nếu sai |

## Responsive

- **320px / 375px:** Khối thông tin và form giải trình xếp 1 cột gọn.
- **768px / 1280px:** Sidebar trái `248px`, bố cục 2 cột trong vùng nội dung.

## Tiêu chí nghiệm thu

- [ ] `SELLER` liên quan xem được bằng chứng qua Signed URL và gửi giải trình thành công khi hồ sơ `OPEN`/`UNDER_REVIEW` (`US-18`).
- [ ] `SELLER` không liên quan truy cập hồ sơ của shop khác bị BE từ chối `403`.
