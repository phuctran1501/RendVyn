---
trigger: glob
globs: "FE_*/src/**/*.jsx, FE_*/src/**/*.tsx, FE_*/src/**/*.css, FE_*/src/constants/motion*, DESIGN_SYSTEM.md, docs/ui-ux/**"
description: Cách áp dụng và tự kiểm tra DESIGN_SYSTEM.md khi viết giao diện, gồm token, bo góc, icon, chuyển động, responsive, khả năng truy cập.
---

# Tuân thủ design system

`DESIGN_SYSTEM.md` ở thư mục gốc là tài liệu thiết kế chính thức: token ở frontmatter, quy tắc ở phần Markdown. Rule này chỉ quy định cách áp dụng, không chép token.

## Trước khi làm giao diện

1. `DESIGN_SYSTEM.md` còn `status: draft` hoặc phần cần dùng còn `_Chưa điền._` thì hỏi trước, hoặc đề nghị chạy `/design-system`.
2. Đọc phần liên quan trong `DESIGN_SYSTEM.md`: màu, typography, component, chuyển động, responsive.
3. Đọc spec trang trong `docs/ui-ux/pages/` và ảnh thiết kế nếu có.
4. Tìm component có sẵn trong `components/ui` và `components/common` trước khi viết mới.

## Khi viết

- Màu, bóng, font, bo góc chỉ qua token trong file `source` ghi ở frontmatter, dùng bằng class Tailwind như `bg-primary`, `text-muted`. Token chưa có thì đề xuất, được duyệt mới thêm vào cả `theme.css` lẫn `DESIGN_SYSTEM.md`.
- Chuyển động chỉ dùng preset có tên trong file preset của dự án. Preset mới thêm vào file đó và mục Chuyển động của `DESIGN_SYSTEM.md`.
- Viết cho màn hẹp trước, mở rộng bằng `sm:`, `md:`, `lg:`, `xl:`.
- Không tự đổi phong cách so với design system và ảnh thiết kế.

## Kiểm tra trước khi báo xong

| Hạng mục | Cách kiểm |
| --- | --- |
| Token | File vừa sửa không có `#` mã hex, `rgb(`, `slate-`, `gray-`, `zinc-`, `shadow-sm`, `shadow-md`, `shadow-lg` |
| Bo góc | Đúng bậc trong mục Bo góc: nút và ô nhập, thẻ, hộp thoại |
| Icon | Chỉ bộ icon ghi trong mục Icon, cỡ 16, 20, 24, có ghi trong spec |
| Chuyển động | Chỉ preset có sẵn, không lặp vô hạn, tôn trọng giảm chuyển động |
| Trạng thái | Có đang tải, rỗng, lỗi; nút gọi API có `disabled` và loading |
| Responsive | Mở bằng `playwright-cli`: không tràn ngang ở 320px; chụp snapshot ở 375px, 768px, 1280px |
| Truy cập | Vùng chạm 44px, focus nhìn thấy được, Esc đóng hộp thoại, nút chỉ có icon có nhãn |
| Tương phản | Thêm cặp màu chữ trên nền mới thì thêm vào `contrast` trong frontmatter và chạy `node scripts/design/contrast.mjs` |

Code đang lệch design system ngoài phạm vi được giao thì báo lại, không tự sửa.
