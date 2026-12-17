---
status: approved
updated: 2026-12-17
route: "/rooms/[id]"
roles: ["CUSTOMER"]
stories: ["US-04", "US-05", "US-10", "US-11"]
---

# Studio không gian 3D và thiết kế nội thất (`P1`)

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/rooms/[id]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Là không gian làm việc trung tâm của **Spatial Commerce (`P1`)**: cho phép khách hàng xem căn phòng 3D của mình, lưu/so sánh nhiều phương án thiết kế, đặt thử sản phẩm thật (`TO_BUY`) và khối đồ đã có (`OWNED`), chạy kiểm tra kích thước & va chạm, nhận cảnh báo hết hàng/đổi giá, nhờ AI đề xuất bố trí theo ngân sách và chuyển sản phẩm cần mua vào giỏ hàng. *(Chi tiết engine render/tương tác 3D bổ sung sau khi chốt ADR thư viện 3D trong `STACK.md`.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thanh công cụ trên cùng | Nút quay lại `/rooms`, tên phòng, bộ chọn/so sánh nhiều phương án thiết kế, nút chuyển sang giỏ | `GET /api/rooms/:id`, `POST /api/rooms/:id/designs` | Luôn thấy nút quay lại trên mobile |
| Khung cảnh 3D tương tác *(chờ ADR 3D)* | Hiển thị phòng 3D, đồ `OWNED` & `TO_BUY`, nét kích thước `cm`, cảnh báo va chạm/vượt kích thước | `GET /api/rooms/:id`, `PATCH /api/rooms/:id/designs/:designId` | Mobile `375px`: xem, chạm chọn món, đổi biến thể |
| Bảng nổi công cụ & giỏ thiết kế | Thêm SP thật (`TO_BUY`) hoặc khối đồ (`OWNED`), chỉnh kích thước/vị trí/biến thể, xem tổng tiền chỉ tính `TO_BUY`, cảnh báo hết hàng/đổi giá & gợi ý AI | `GET /api/products`, `POST /api/rooms/:id/designs/ai-suggest`, `POST /api/cart/from-design`, `DELETE /api/rooms/:id/designs/:designId` | Nền kính mờ đạt tương phản `>= 4.5:1` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Quay lại danh sách phòng | `ArrowLeft` | Quay về `/rooms` (luôn hiển thị ở góc trên mobile) | Không | `CUSTOMER` (chủ sở hữu) |
| Thêm phương án thiết kế | `CopyPlus` | Gọi `POST /api/rooms/:id/designs` tạo phương án mới để so sánh | `disabled` + loading khi tạo | `CUSTOMER` (chủ sở hữu) |
| Thêm sản phẩm (`TO_BUY`) / Đồ có sẵn (`OWNED`) | `Plus` | Mở drawer chọn sản phẩm thật hoặc nhập khối `D×R×C` cho `OWNED` | `disabled` khi chưa `CONFIRMED` với kiểm tra | `CUSTOMER` (chủ sở hữu) |
| Kiểm tra tương thích & Lưu bố trí | `ShieldCheck` | Gọi `PATCH /api/rooms/:id/designs/:designId` lưu vị trí và nhận kết quả vượt kích thước/va chạm | `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| AI gợi ý bố trí theo ngân sách | `Sparkles` | Nhập ngân sách (vd `15.000.000 VND`) & phong cách, gọi `POST /api/rooms/:id/designs/ai-suggest` (hoặc gợi ý SP thay thế) | `disabled` + loading khi AI đang chạy; vẫn dùng tay được nếu AI lỗi | `CUSTOMER` (chủ sở hữu) |
| Chuyển vào giỏ hàng | `ShoppingCart` | Chọn tất cả hoặc một phần món `TO_BUY` còn `ACTIVE`, gọi `POST /api/cart/from-design` | `disabled` khi không có món `TO_BUY` khả dụng hoặc đang gửi | `CUSTOMER` (chủ sở hữu) |
| Xóa phương án thiết kế | `Trash2` | Hộp thoại xác nhận, gọi `DELETE /api/rooms/:id/designs/:designId` | `disabled` khi chỉ còn phương án cuối hoặc đang xóa | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Bảng nổi kéo từ dưới lên trên mobile / drawer chọn sản phẩm | `slide-panel` |
| Hộp thoại AI gợi ý / xác nhận xóa phương án | `fade` |
| Phản hồi chuyển sản phẩm từ thiết kế sang giỏ | `added` |

## Trạng thái giao diện

- **Đang tải:** Skeleton khung cảnh 3D tràn màn hình và bảng nổi bên phải trên nền `surface`.
- **Rỗng:** Khi phương án mới chưa có món đồ nào, trong bảng nổi hiển thị *"Căn phòng chưa có món đồ nào. Hãy thêm sản phẩm từ sàn hoặc nhờ AI gợi ý."* kèm nút `Thêm sản phẩm ngay`.
- **Lỗi:** Nếu AI trả lỗi/timeout, hiển thị câu dự phòng *"AI tạm thời không phản hồi, bạn vẫn có thể tự thêm và bố trí sản phẩm thủ công."* (`BR-AI-05`); nếu phòng chưa `CONFIRMED` mà gửi kiểm tra tương thích, BE trả `409` kèm nút đi xác nhận kích thước (`/rooms/[id]/confirm`).
- **Không đủ quyền:** Truy cập phòng của người khác bị BE trả `403` và chuyển `/403` (`US-05`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Kiểm tra tương thích vật lý | Phòng phải ở `RoomSpaceStatus = CONFIRMED` | Nếu chưa `CONFIRMED` BE trả `409`: *"Vui lòng xác nhận kích thước căn phòng trước khi kiểm tra va chạm."* (`US-04`) |
| Đồ `OWNED` vs `TO_BUY` | Đồ `OWNED` chỉ tính vào kiểm tra va chạm, không cộng tiền | Tổng chi phí chỉ tính sản phẩm `TO_BUY` (`BR-SPATIAL-02`) |
| Món `TO_BUY` hết hàng / đổi giá | Backend kiểm tra đối chiếu khi mở thiết kế | Hiện huy hiệu cảnh báo + nút xem sản phẩm thay thế phù hợp (`BR-SPATIAL-03`, `BR-SPATIAL-04`) |
| Ngân sách AI gợi ý | Số nguyên `> 0` (`VND`) | *"Ngân sách phải là số tiền lớn hơn 0."* |

## Responsive

- **320px / 375px:** Khung 3D tràn màn hình; bảng nổi chuyển thành **bảng kéo từ dưới lên (`slide-panel`)**; **ẩn thanh điều hướng dưới** và luôn có nút `Quay lại`; trên `375px` hỗ trợ xem 3D, chạm chọn món, đổi biến thể, xem cảnh báo và thêm giỏ, kèm banner gợi ý dùng máy tính cho thao tác kéo thả bố trí nâng cao.
- **768px / 1280px:** Cảnh 3D tràn màn hình, bảng nổi bên phải nền kính mờ (chữ đạt `>= 4.5:1`), hỗ trợ đầy đủ thao tác thêm/di chuyển/xoay/xóa đồ nội thất.

## Tiêu chí nghiệm thu

- [ ] Chỉ phòng ở trạng thái `CONFIRMED` mới chạy được kiểm tra kích thước & va chạm; phòng `PENDING_CONFIRMATION` bị chặn `409` (`US-04`).
- [ ] Thêm đồ `OWNED` và `TO_BUY` tính tổng chi phí chỉ cộng món `TO_BUY`; yêu cầu AI gợi ý ngân sách 15 triệu chỉ trả sản phẩm `ACTIVE` thật trên sàn (`US-10`).
- [ ] Khi một món `TO_BUY` hết hàng hoặc đổi giá, mở lại thiết kế thấy cảnh báo và sản phẩm thay thế (`US-10`).
- [ ] Khi dịch vụ AI không khả dụng, bấm chuyển món `TO_BUY` vào giỏ (`POST /api/cart/from-design`) vẫn thành công (`US-11`).
- [ ] Trên `375px`, thanh điều hướng dưới được ẩn và nút quay lại luôn nhìn thấy được.
