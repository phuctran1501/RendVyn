---
status: draft
updated: 2026-12-08
name: ""
description: ""
source: "FE_<Tên>/src/assets/styles/theme.css"
colors:
  primary: ""
  primary-dark: ""
  primary-light: ""
  primary-50: ""
  primary-100: ""
  primary-200: ""
  primary-950: ""
  accent: ""
  accent-soft: ""
  accent-strong: ""
  page: ""
  surface: ""
  white: "#ffffff"
  line: ""
  line-strong: ""
  ink: ""
  ink-strong: ""
  muted: ""
  success: ""
  success-strong: ""
  warning: ""
  warning-strong: ""
  danger: ""
  danger-strong: ""
  info: ""
  info-strong: ""
contrast:
  - [ink, white]
  - [ink, page]
  - [muted, white]
  - [muted, page]
  - [white, primary]
  - [white, primary-dark]
  - [accent-strong, white]
  - [success-strong, white]
  - [warning-strong, white]
  - [danger-strong, white]
  - [info-strong, white]
typography:
  fontFamily: ""
  weights:
    regular: 400
    medium: 500
    semibold: 600
    bold: 700
  display: { fontSize: "", fontWeight: 700, lineHeight: 1.1 }
  headline: { fontSize: "", fontWeight: 700, lineHeight: 1.2 }
  title: { fontSize: "", fontWeight: 600, lineHeight: 1.4 }
  body: { fontSize: "", fontWeight: 400, lineHeight: 1.5 }
  label: { fontSize: "", fontWeight: 500, lineHeight: 1.4 }
rounded:
  control: ""
  card: ""
  dialog: ""
  full: "9999px"
shadow:
  card: ""
  card-hover: ""
  raised: ""
spacing: [4, 8, 12, 16, 24, 32, 48]
breakpoints:
  sm: 640
  md: 768
  lg: 1024
  xl: 1280
---

# Design System

Tài liệu thiết kế chính thức. Token nằm ở YAML frontmatter phía trên, quy tắc nằm ở phần Markdown. Token trong code nằm ở file ghi trong trường `source`. **Đổi token thì sửa cả hai nơi trong cùng một commit.**

<!--
Hướng dẫn điền:
- Chạy /design-system để agent phỏng vấn và điền giúp, hoặc tự điền.
- Tên token cố định, rules và component dựa vào các tên này. Chỉ điền giá trị. Cần token mới thì thêm vào đây trước khi dùng.
- Danh sách contrast là các cặp chữ trên nền cần đạt chuẩn. Kiểm tra bằng: node scripts/design/contrast.mjs
- Mục còn "_Chưa điền._" thì agent hỏi trước khi làm giao diện liên quan.
- Đọc lại xong thì tự đổi status ở đầu file thành approved.
-->

## 1. Triết lý thiết kế

<!-- Một câu "ngôi sao dẫn đường" cho cảm giác tổng thể, và 3 đến 4 nguyên tắc. Lấy từ Brand Commitments và Product Principles trong PRODUCT.md. -->

_Chưa điền._

## 2. Ngôn ngữ thị giác

<!-- Viền hay bóng để tách khối, nhịp nền giữa các section, bố cục đối xứng hay bất đối xứng, có chế độ tối không, có dùng gradient hay glassmorphism không và ở đâu. -->

_Chưa điền._

## 3. Màu sắc

| Nhóm | Token | Dùng cho |
| --- | --- | --- |
| Primary | `primary` | Nút chính, mục đang chọn, số liệu nổi bật |
| Primary | `primary-dark` | Hover của nút chính |
| Primary | `primary-light` | Vòng sáng focus |
| Primary | `primary-50`, `primary-100`, `primary-200` | Nền hover, nền mục active |
| Primary | `primary-950` | Footer, dải nội dung tối |
| Accent | `accent`, `accent-soft` | Điểm nhấn nhỏ. Không dùng cho nút |
| Accent | `accent-strong` | Chữ điểm nhấn trên nền sáng |
| Neutral | `page`, `surface`, `white` | Nền trang, nền phụ và skeleton, nền thẻ và hộp thoại |
| Neutral | `line`, `line-strong` | Viền 1px, vách ngăn, viền hover của ô nhập |
| Neutral | `ink`, `ink-strong`, `muted` | Chữ chính, tiêu đề lớn, chữ phụ |
| Status | `success`, `warning`, `danger`, `info` | Chấm trạng thái, icon, nền 10% |
| Status | `*-strong` | Chữ trạng thái trên nền sáng, phải đạt 4.5:1 |

**Quy tắc màu**

- **Chỉ dùng token.** Không viết mã hex, `rgb(`, hay màu mặc định của Tailwind như `slate-`, `gray-`, `red-` trong component.
- **Tiết chế màu chính.** `primary` dành cho hành động chính và số liệu. Mỗi màn hình một hành động chính nổi bật.
- **Huy hiệu trạng thái:** nền 10% màu, chữ tông `*-strong`, chấm tròn màu đứng trước nhãn. Nhãn và tông lấy từ hằng số trạng thái trong FE, khớp `docs/business/enum.md`.
- **Không dùng màu thay chữ.** Trạng thái luôn có nhãn văn bản.

## 4. Typography

| Cấp | Dùng cho |
| --- | --- |
| Display | Tiêu đề hero, số liệu lớn |
| Headline | Tiêu đề trang |
| Title | Tên khối nội dung, tiêu đề hộp thoại, tên mục trên thẻ |
| Body | Nội dung, ô bảng, nút, ô nhập |
| Label | Nhãn form, huy hiệu, ghi chú, lỗi nhỏ |

- Font phải có đủ bộ ký tự tiếng Việt và hiển thị dấu rõ.
- `font-bold` chỉ cho tiêu đề trang, section và số liệu. Nút, nhãn, tiêu đề khối tối đa `font-semibold`.

## 5. Layout

<!-- Container rộng tối đa bao nhiêu, padding hai bên, layout theo vùng: trang công khai, khu người dùng, khu quản lý. Điều hướng trên điện thoại. -->

_Chưa điền._

- Khoảng cách theo thang `spacing` ở frontmatter.
- Nút và ô nhập cao tối thiểu 44px.

## 6. Độ nổi

- **Viền trước, bóng sau:** khối tĩnh tách bằng viền `line`. Bóng dành cho tương tác và lớp nổi.
- `shadow.card` cho header khi cuộn, `shadow.card-hover` cho hộp thoại, dropdown, toast, thẻ khi hover, `shadow.raised` cho khối nổi bật dùng tiết chế.
- Không tự chế bóng, không dùng `shadow-sm`, `shadow-md`, `shadow-lg` mặc định của Tailwind.

## 7. Bo góc

| Thành phần | Token |
| --- | --- |
| Nút, ô nhập | `rounded.control` |
| Thẻ, panel, toast | `rounded.card` |
| Hộp thoại, khối lớn nổi bật | `rounded.dialog` |
| Huy hiệu, avatar, nút tròn | `rounded.full` |

Càng lớn và càng nổi thì bo càng nhiều, không vượt `rounded.dialog`.

## 8. Icon

- **Bộ icon duy nhất:** _Chưa điền._ <!-- Ví dụ lucide-react, khớp STACK.md. -->
- Cỡ 16 trong nút và chữ, 20 mặc định, 24 cho tiêu đề và trạng thái rỗng.
- Icon cho nút nào phải ghi trong spec trang. Spec không ghi thì không thêm. Không dùng emoji làm icon.

## 9. Component

<!-- Danh sách component dùng chung khi đã có code: tên, đường dẫn, API chính, khi nào dùng. Agent phải dùng component có sẵn trước khi viết mới. -->

_Chưa có._

**Trạng thái bắt buộc cho mọi danh sách, form, khối gọi API:**

| Trạng thái | Yêu cầu |
| --- | --- |
| Đang tải | Skeleton đúng hình khối thật, không chỉ một spinner giữa trang |
| Rỗng | Câu giải thích và hành động tiếp theo nếu có |
| Lỗi | Thông báo lấy từ BE, nút Thử lại |
| Đang gửi | Nút `disabled` kèm trạng thái loading, chống bấm đúp |
| Thành công | Toast hoặc cập nhật ngay trên giao diện |

## 10. Chuyển động

<!-- Thư viện, dải thời lượng, danh sách preset có tên, vùng nào được dùng chuyển động nào. -->

_Chưa điền._

- Chỉ dùng preset có tên. Preset mới phải thêm vào file preset trong code và vào mục này.
- Không lặp vô hạn trừ trạng thái đang tải. Không che nội dung thiết yếu.
- Tôn trọng chế độ giảm chuyển động của hệ điều hành.

## 11. Responsive

- Viết cho màn hẹp trước, mở rộng bằng `sm:`, `md:`, `lg:`, `xl:`.
- Không tràn ngang ở 320px. Kiểm tra bằng `playwright-cli` ở 375px, 768px, 1280px.
- Bảng rộng có khung cuộn ngang riêng, không làm cả trang cuộn ngang.

## 12. Khả năng truy cập

- Chữ thường đạt tương phản 4.5:1, chữ lớn và icon mang nghĩa đạt 3:1. Kiểm tra bằng `node scripts/design/contrast.mjs`.
- Thao tác được bằng bàn phím: focus nhìn thấy được, Esc đóng hộp thoại, thứ tự Tab hợp lý.
- Nút chỉ có icon phải có nhãn truy cập. Ô nhập có label. Ảnh mang nghĩa có `alt`.

## 13. Nên và không nên

**Tránh các dấu hiệu "giao diện do AI làm":**

- Gradient tím xanh rập khuôn, gradient trên nút và thẻ thường.
- Thẻ lồng trong thẻ, khung hộp dày đặc thay vì khoảng trắng và vách ngăn mỏng.
- Dùng một font mặc định cho mọi dự án mà không có lý do.
- Nền xám nhợt thiếu tương phản, chữ xám nhạt trên nền trắng.
- Icon trang trí vô nghĩa ở mọi tiêu đề, emoji thay icon.
- Hiệu ứng phô diễn: nảy, xoay, lặp liên tục.
- Bỏ qua chữ quá dài, danh sách rỗng, mạng chậm, lỗi.

**Riêng dự án:** _Chưa điền._
