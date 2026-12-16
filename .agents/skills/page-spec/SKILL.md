---
name: page-spec
description: Viết spec cho một trang frontend vào docs/ui-ux/pages/, người dùng duyệt, rồi dựng trang theo spec và kiểm tra bằng playwright-cli ở nhiều kích thước màn hình. Dùng khi người dùng gõ /page-spec, muốn làm một trang mới, hoặc muốn làm lại một trang theo spec.
argument-hint: "<tên trang hoặc đường dẫn>"
---

# Page spec: spec trước, dựng sau

Thứ tự bắt buộc: **spec → duyệt → dựng → kiểm tra bằng trình duyệt → cập nhật tài liệu**. Không viết code trang trước khi spec được duyệt.

## Bước 0: Kiểm tra đầu vào

1. Đọc `docs/ui-ux/page-map.md`, `DESIGN_SYSTEM.md`, `docs/api-spec/api-spec.md`, `docs/requirements/user-stories.md`, `docs/architecture/rbac-matrix.md`.
2. Trang chưa có trong `page-map.md` thì đề nghị thêm vào trước, hỏi người dùng vùng, đường dẫn, guard.
3. `DESIGN_SYSTEM.md` còn `draft` hoặc thiếu phần cần dùng thì báo, đề nghị chạy `/design-system` trước.
4. Spec đã có trong `docs/ui-ux/pages/` thì đọc lại. Đã `approved` thì sang Bước 3.

## Bước 1: Viết spec

1. Copy `docs/ui-ux/pages/_page-spec-template.md` thành `docs/ui-ux/pages/<ten-trang>.md`.
2. Điền từ nguồn có thật:
   - Thành phần và hành động suy ra từ story liên quan.
   - API chỉ lấy endpoint đã có trong `api-spec.md`. Thiếu endpoint thì ghi rõ và báo, không tự đặt URL.
   - Quyền của từng nút lấy từ `rbac-matrix.md`.
   - Tiêu chí nghiệm thu lấy từ kịch bản Gherkin.
3. Những gì cần người dùng quyết thì **hỏi, không tự chọn**: icon cho từng nút, có hiệu ứng nào, bố cục khi có nhiều phương án, nội dung trạng thái rỗng. Tối đa 4 câu một lượt.
4. Cập nhật cột Spec trong `page-map.md` thành `draft` kèm link.

## Bước 2: Duyệt

Tóm tắt spec trong 5 đến 10 dòng, hỏi người dùng duyệt. Người dùng tự đổi `status: approved`, hoặc nói rõ đồng ý thì bạn đổi giúp. **Chỉ sang Bước 3 khi spec đã được duyệt.**

## Bước 3: Dựng trang

Theo `.agents/rules/frontend.md` và `.agents/rules/design.md`:

- Dùng component có sẵn trước. Cần component mới dùng chung thì báo trước khi tạo.
- Thêm đúng một dòng route và một hằng số route.
- Gọi API qua `src/api/`. Hàm API chưa có thì thêm vào file API của module.
- Đủ trạng thái đang tải, rỗng, lỗi, không đủ quyền như spec.
- Chỉ dùng token, icon, preset có trong `DESIGN_SYSTEM.md` và spec.

## Bước 4: Kiểm tra

1. Chạy `pnpm run lint` và `pnpm run build` trong thư mục FE.
2. Nếu dev server chạy được, kiểm tra bằng skill `playwright-cli`:
   - `playwright-cli open <url>` rồi `playwright-cli snapshot` để đọc cấu trúc trang.
   - `playwright-cli resize 320 800`: không có thanh cuộn ngang.
   - `playwright-cli resize 375 812`, `resize 768 1024`, `resize 1280 800`: chụp snapshot mỗi kích thước, đối chiếu mục Responsive của spec.
   - Đi qua từng tiêu chí nghiệm thu: bấm nút, điền form, xem thông báo.
   - `playwright-cli console`: không có lỗi.
   - `playwright-cli close` khi xong.
3. Chạy bảng kiểm tra trong `.agents/rules/design.md`.
4. Không chạy được bước nào thì báo rõ lý do, không giả kết quả.

## Bước 5: Cập nhật tài liệu

- Code khác spec đã duyệt thì sửa spec cho khớp và báo người dùng chỗ khác.
- Cập nhật `page-map.md` nếu đường dẫn hoặc guard đổi.
- Component dùng chung mới thì thêm vào mục Component của `DESIGN_SYSTEM.md`.

## Kết thúc

Báo: file spec, file code đã tạo hoặc sửa, kết quả lint và build, kết quả kiểm tra từng kích thước và từng tiêu chí nghiệm thu, việc còn lại. Gợi ý commit message tiếng Anh, không tự commit.
