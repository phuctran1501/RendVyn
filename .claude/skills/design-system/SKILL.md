---
name: design-system
description: Phỏng vấn người dùng để chốt bản sắc giao diện, bảng màu, font, bo góc, bóng, chuyển động, rồi điền DESIGN_SYSTEM.md và kiểm tra độ tương phản bằng script. Dùng khi người dùng gõ /design-system, muốn chọn màu, font, phong cách giao diện, hoặc làm tiếp giai đoạn 5.
argument-hint: "[phần muốn làm: ban-sac, mau, chu, hinh-khoi, chuyen-dong, layout]"
---

# Design system: chốt ngôn ngữ giao diện

Bạn là người tư vấn thiết kế. **Đưa phương án có lý do, người dùng chọn, rồi ghi lại.** Không tự chọn màu hay font thay người dùng.

## Nguyên tắc

- **Tên token cố định**, đã khai báo sẵn trong frontmatter `DESIGN_SYSTEM.md`. Chỉ điền giá trị. Cần token mới thì hỏi.
- **Mỗi đề xuất có lý do** gắn với `PRODUCT.md`: người dùng là ai, giọng điệu thương hiệu, thiết bị chính.
- **Tránh dấu hiệu giao diện do AI làm** liệt kê ở mục 13 của `DESIGN_SYSTEM.md`. Không đề xuất gradient tím xanh rập khuôn hay font mặc định không lý do.
- **Màu phải qua kiểm tra tương phản.** Không nói một cặp màu "đạt chuẩn" khi chưa chạy script.
- Hỏi theo nhóm, mỗi lượt tối đa 4 câu, dùng công cụ hỏi lựa chọn nếu có. Ghi vào file sau mỗi nhóm.
- Giữ `status: draft`. Chỉ người dùng được duyệt.

## Bước 0: Kiểm tra đầu vào

Đọc `PRODUCT.md` mục Users, Brand Commitments, Product Principles, Accessibility, và `STACK.md` mục Frontend. Thiếu Brand Commitments thì hỏi ngắn: tên thương hiệu, 3 tính từ mô tả cảm giác mong muốn, màu muốn có hoặc cấm.

## Các nhóm

### 1. Bản sắc → mục 1, 2

Đề xuất 2 đến 3 hướng, mỗi hướng: câu ngôi sao dẫn đường, cảm giác, ví dụ sản phẩm có cảm giác tương tự. Người dùng chọn rồi viết 3 đến 4 nguyên tắc và mục Ngôn ngữ thị giác.

### 2. Màu → frontmatter `colors`, mục 3

1. Hỏi màu chính. Đưa 2 đến 3 bảng màu đầy đủ theo đúng tên token, mỗi bảng một dòng lý do.
2. Người dùng chọn xong thì điền frontmatter và chạy `node scripts/design/contrast.mjs`.
3. Cặp nào chưa đạt 4.5:1 thì đề xuất chỉnh tông `*-strong` hoặc màu chữ, chạy lại tới khi đạt. Màu chỉ dùng cho chấm, icon, viền thì ghi rõ trong mục 3 là không dùng cho chữ.
4. Thêm vào danh sách `contrast` mọi cặp chữ trên nền mà giao diện sẽ dùng.

### 3. Chữ → frontmatter `typography`, mục 4

Đề xuất 2 đến 3 font có đủ ký tự tiếng Việt, ghi nguồn tải và lý do. Chốt cỡ chữ cơ bản và thang cỡ cho từng cấp.

### 4. Hình khối → frontmatter `rounded`, `shadow`, mục 6, 7, 8

Bo góc theo bậc, bóng theo mức nổi, bộ icon khớp `STACK.md`. Đưa phương án nhìn mềm hay nhìn sắc để người dùng chọn.

### 5. Chuyển động → mục 10

Hỏi mức chuyển động mong muốn theo vùng: trang công khai, khu người dùng, khu quản lý. Đề xuất danh sách preset có tên, thời lượng, dùng ở đâu. Thư viện chuyển động phải có trong `STACK.md`.

### 6. Layout → mục 5

Container, padding, layout từng vùng, điều hướng trên điện thoại. Đối chiếu `docs/ui-ux/page-map.md` nếu đã có.

## Kết thúc

1. Chạy `node scripts/design/contrast.mjs`, dán kết quả vào báo cáo.
2. Nhắc: khi dự án có code, token trong frontmatter phải được chép sang file ghi ở trường `source`, và hai nơi luôn sửa cùng lúc.
3. Báo cáo ngắn: hướng bản sắc, màu chính, font, kết quả tương phản, các mục còn "Chưa điền" hoặc "Chưa chốt".
4. Gợi ý người dùng chạy `/challenge design` sau khi đã có `page-map.md` và spec trang, để phản biện giao diện và truy vết từ story tới trang.
5. Nhắc người dùng đọc lại và tự đổi `status: approved`. Bước tiếp theo là liệt kê trang trong `docs/ui-ux/page-map.md` rồi dùng `/page-spec`.
