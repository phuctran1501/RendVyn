---
status: approved
updated: 2026-12-17
route: "/account/disputes/[id]"
roles: ["CUSTOMER"]
stories: ["US-18"]
---

# Chi tiết tranh chấp và bổ sung bằng chứng

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/disputes/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị diễn biến hồ sơ tranh chấp giữa khách hàng và cửa hàng, bằng chứng hai bên đã nộp (đọc qua Signed URL `PrivateFile`), quyết định cuối của `ADMIN` (`RESOLVED`/`CLOSED`), và cho phép khách hàng bổ sung giải trình/bằng chứng khi hồ sơ chưa đóng.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thông tin hồ sơ & quyết định `ADMIN` | Huy hiệu `DisputeStatus`, liên kết đơn hàng/trả hàng, kết quả quyết định cuối của `ADMIN` | `GET /api/disputes/:id` | BE kiểm tra quyền bên liên quan |
| Dòng thời gian giải trình & bằng chứng | Hiển thị nội dung giải trình hai bên và ảnh/file qua Signed URL ngắn hạn | `GET /api/disputes/:id`, `GET /api/storage/private-files/:id` | Không lưu URL công khai |
| Form bổ sung bằng chứng | Nhập nội dung giải trình và tải thêm ảnh bằng chứng riêng tư | `POST /api/storage/private-files`, `POST /api/disputes/:id/evidences` | Khóa form khi `RESOLVED`/`CLOSED` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tải ảnh bằng chứng | `Paperclip` | Gọi `POST /api/storage/private-files` lấy `fileId` | `disabled` + loading khi đang upload | `CUSTOMER` (bên liên quan) |
| Gửi giải trình / bằng chứng | `Send` | Gọi `POST /api/disputes/:id/evidences` và refetch chi tiết | Ẩn hoặc `disabled` khi `CLOSED`/`RESOLVED`; loading khi gửi | `CUSTOMER` (bên liên quan) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Phản hồi thêm bằng chứng mới | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton thông tin hồ sơ và danh sách bằng chứng nền `surface`.
- **Rỗng:** Nếu chưa có thêm giải trình phụ nào ngoài lý do mở đầu, hiển thị *"Chưa có giải trình bổ sung nào."* trong khu dòng thời gian.
- **Lỗi:** `404` hiển thị *"Không tìm thấy hồ sơ tranh chấp."* kèm nút quay lại `/account/disputes`; lỗi khác hiện nút `Thử lại`.
- **Không đủ quyền:** Người không liên quan giao dịch nhận `403` từ BE và điều hướng sang `/403` (`US-18`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Nội dung giải trình | Bắt buộc, `10`–`1000` ký tự | *"Nội dung giải trình tối thiểu 10 ký tự."* |
| File bằng chứng | Ảnh `JPEG`/`PNG`/`WebP`, `<= 5 MB` | Báo lỗi `400`/`413` nếu vượt chuẩn |
| Gửi thêm khi hồ sơ đã `CLOSED` | BE trả `409` | *"Hồ sơ tranh chấp đã đóng, không thể bổ sung thêm."* |

## Responsive

- **320px / 375px:** Các khối thông tin, bằng chứng và form gửi xếp 1 cột, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Bố cục 2 cột trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Khách hàng bên liên quan xem được đầy đủ bằng chứng qua Signed URL và gửi thêm bằng chứng khi ở `OPEN`/`UNDER_REVIEW` (`US-18`).
- [ ] Người dùng không phải bên trong giao dịch truy cập `/account/disputes/[id]` bị BE từ chối `403`.
