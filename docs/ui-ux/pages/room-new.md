---
status: approved
updated: 2026-12-17
route: "/rooms/new"
roles: ["CUSTOMER"]
stories: ["US-01", "US-02", "US-20"]
---

# Tạo không gian sống 3D mới (`P1` & `P2`)

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/rooms/new/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách hàng khởi tạo căn phòng 3D mới bằng **Manual Room Builder** (`P1`: nhập kích thước và cấu trúc thủ công, sẵn sàng hoạt động kể cả khi AI không khả dụng), đồng thời là cổng cho **`Image Upload`** và **`Guided Room Scan`** bằng camera ở `P2` (tuyệt đối không cho tải lên hay lưu trữ file video).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ chọn phương thức (`RoomCreationMethod`) | `MANUAL_BUILDER` (`P1`, mặc định sẵn dùng), `IMAGE_UPLOAD` (`P2`), `GUIDED_SCAN` (`P2`) | `POST /api/rooms` | Hiện rõ ghi chú P2 chưa mở nếu chưa triển khai |
| Form `MANUAL_BUILDER` (`P1`) | Nhập tên phòng, loại phòng, `lengthCm`, `widthCm`, `heightCm`, vị trí cửa đi/cửa sổ cơ bản | `POST /api/rooms` | Tạo thẳng sang `CONFIRMED` rồi chuyển `/rooms/[id]` |
| Khối `IMAGE_UPLOAD` (`P2`) | Tải lên nhiều ảnh chụp góc phòng (từ chối định dạng video), kiểm tra chất lượng trước khi gửi | `POST /api/rooms`, `POST /api/rooms/:id/scan-images`, `POST /api/rooms/:id/reconstruct` | Cấm hoàn toàn `.mp4`, `.mov`, `video/*` (`BR-DATA-01`) |
| Khối `GUIDED_SCAN` (`P2`) | Xin quyền camera WebRTC trên trình duyệt, hướng dẫn xoay camera chọn khung hình đạt chuẩn, bỏ khung mờ/thiếu sáng/trùng, nén ảnh gửi lên | `POST /api/rooms`, `POST /api/rooms/:id/scan-images`, `POST /api/rooms/:id/reconstruct` | Từ chối quyền camera chuyển sang `IMAGE_UPLOAD`/`MANUAL_BUILDER` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tạo phòng thủ công (`MANUAL_BUILDER`) | `Ruler` | Validate kích thước (`> 0`), gọi `POST /api/rooms` tạo phòng `CONFIRMED` và chuyển `/rooms/[id]` | `disabled` + loading khi đang gửi | `CUSTOMER` |
| Bắt đầu quét camera (`GUIDED_SCAN` – P2) | `Camera` | Xin quyền `getUserMedia`, thu thập & lọc khung hình tại client | Chuyển chế độ chọn phương án khác nếu từ chối quyền | `CUSTOMER` |
| Tải ảnh góc phòng (`IMAGE_UPLOAD` – P2) | `ImagePlus` | Kiểm tra định dạng ảnh hợp lệ (chặn video), tải lên & chuyển `/rooms/[id]/confirm` | `disabled` + loading khi upload/reconstruct | `CUSTOMER` |
| Chuyển sang nhập thủ công | `ArrowRight` | Giữ nguyên bản ghi phòng đã tạo, đổi phương thức sang `MANUAL_BUILDER` (`BR-ROOM-04`) | Không | `CUSTOMER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển đổi tab phương thức tạo phòng | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton chọn 3 thẻ phương thức và form nhập kích thước.
- **Rỗng:** Mặc định hiển thị form `MANUAL_BUILDER` sẵn sàng nhập liệu.
- **Lỗi:** Lỗi validate kích thước (`<= 0` → `400`), upload nhầm file video (`400`), hoặc từ chối camera hiển thị cảnh báo rõ kèm nút chuyển `MANUAL_BUILDER`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/rooms/new`; thiếu `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `name` | Bắt buộc, `2`–`100` ký tự | *"Vui lòng nhập tên căn phòng."* |
| `lengthCm`, `widthCm`, `heightCm` | Số dương `> 0` (ví dụ `100`–`5000` cm) | *"Kích thước phòng phải lớn hơn 0 cm."* (`400`, `US-20`) |
| Chọn file video ở `IMAGE_UPLOAD` | Mọi file MIME `video/*` hoặc đuôi video | Chặn ở client và BE trả `400`: *"Hệ thống không hỗ trợ tải lên video, vui lòng chỉ chọn ảnh chụp."* (`US-02`) |
| Từ chối quyền truy cập camera | Trình duyệt trả `NotAllowedError` | Hiển thị thông báo không truy cập được camera và nút chuyển sang `IMAGE_UPLOAD` hoặc `MANUAL_BUILDER` (`US-01`) |
| AI không khả dụng | `AI` sập / lỗi | `MANUAL_BUILDER` vẫn tạo phòng `CONFIRMED` bình thường (`US-20`, `BR-AI-05`) |

## Responsive

- **320px / 375px:** Các ô nhập kích thước xếp 1 cột gọn, hiển thị thanh điều hướng dưới (trừ lúc đang mở camera toàn màn hình ở P2 `GUIDED_SCAN`).
- **768px / 1280px:** Container `1280px`, khối chọn phương thức 3 thẻ ngang + form chi tiết bên dưới.

## Tiêu chí nghiệm thu

- [ ] Ở chế độ `MANUAL_BUILDER`, nhập kích thước hợp lệ khi AI không khả dụng vẫn tạo phòng `CONFIRMED` thành công (`201`) (`US-20`).
- [ ] Nhập kích thước `<= 0` bị chặn với mã lỗi `400` (`US-20`).
- [ ] Ở chế độ `IMAGE_UPLOAD` (`P2`), chọn file video bị chặn `400` và không có video nào được lưu (`US-02`).
- [ ] Ở chế độ `GUIDED_SCAN` (`P2`), từ chối quyền camera giữ nguyên phòng và cho phép chuyển `IMAGE_UPLOAD` hoặc `MANUAL_BUILDER` (`US-01`).
