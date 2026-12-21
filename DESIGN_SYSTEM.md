---
status: approved
updated: 2026-12-20
name: "RENDVYN"
description: "Căn hộ hiện đại, tối giản, hơi lạnh; căn phòng và sản phẩm là nhân vật chính"
source: "FE_RendVyn/src/assets/styles/theme.css"
colors:
  primary: "#23506a"
  primary-dark: "#183b4f"
  primary-light: "#5b8fab"
  primary-50: "#eff5f8"
  primary-100: "#dce8ee"
  primary-200: "#b9d0db"
  primary-950: "#0f2733"
  accent: "#4f93b8"
  accent-soft: "#e3f0f6"
  accent-strong: "#2a6a8a"
  page: "#f5f7f9"
  surface: "#edf1f4"
  white: "#ffffff"
  line: "#d5dee4"
  line-strong: "#a9b8c2"
  ink: "#1c2730"
  ink-strong: "#0f1a22"
  muted: "#5a6773"
  success: "#2e9464"
  success-strong: "#1f6b45"
  warning: "#bf7a12"
  warning-strong: "#8a5200"
  danger: "#d64540"
  danger-strong: "#b3261e"
  info: "#3f77c9"
  info-strong: "#2b5ba8"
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
  - [ink, surface]
  - [ink-strong, white]
  - [ink-strong, page]
  - [muted, surface]
  - [primary, white]
  - [primary, page]
  - [primary, primary-50]
  - [primary, primary-100]
  - [accent-strong, page]
  - [accent-strong, accent-soft]
  - [success-strong, page]
  - [warning-strong, page]
  - [danger-strong, page]
  - [info-strong, page]
  - [white, primary-950]
  - [primary-100, primary-950]
  - [success-strong, surface]
  - [warning-strong, surface]
  - [danger-strong, surface]
  - [info-strong, surface]
typography:
  fontFamily: "'Be Vietnam Pro', system-ui, sans-serif"
  weights:
    regular: 400
    medium: 500
    semibold: 600
    bold: 700
  display: { fontSize: "clamp(2.25rem, 5vw, 4rem)", fontWeight: 700, lineHeight: 1.2 }
  headline: { fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.3 }
  title: { fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.4 }
  body: { fontSize: "1rem", fontWeight: 400, lineHeight: 1.5 }
  label: { fontSize: "0.875rem", fontWeight: 500, lineHeight: 1.4 }
rounded:
  control: "12px"
  card: "16px"
  dialog: "24px"
  full: "9999px"
shadow:
  card: "0 1px 3px rgb(15 39 51 / 0.06)"
  card-hover: "0 8px 24px rgb(15 39 51 / 0.10)"
  raised: "0 20px 48px rgb(15 39 51 / 0.14)"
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

**Ngôi sao dẫn đường:** "Bước vào một căn hộ mới: sáng, gọn, mọi món đồ đều có chỗ."

1. **Căn phòng là nhân vật chính.** Giao diện lùi lại. Hơi ấm đến từ gỗ, vải và ánh sáng trong ảnh, không đến từ màu giao diện.
2. **Giải quyết băn khoăn trước khi trang trí.** Ưu tiên câu trả lời cho: có vừa không, đặt ở đâu, phối màu ra sao, giao hàng thế nào.
3. **Con số rõ ràng.** Giá, kích thước, tồn kho và phí giao luôn dễ thấy, không giấu sau hiệu ứng.
4. **Đặc sắc đúng chỗ.** Trang chủ làm thật ấn tượng. Trang mua hàng nhanh và yên. Trang quản lý gọn.

## 2. Ngôn ngữ thị giác

<!-- Viền hay bóng để tách khối, nhịp nền giữa các section, bố cục đối xứng hay bất đối xứng, có chế độ tối không, có dùng gradient hay glassmorphism không và ở đâu. -->

- **Ba mức thể hiện**, dùng chung token, font, icon và component:

| Mức | Trang | Cách thể hiện |
| --- | --- | --- |
| Trải nghiệm | Trang chủ, phòng 3D, phòng mẫu | Cảnh lớn, bố cục được phép bất đối xứng, bảng nổi |
| Mua sắm | Danh mục, sản phẩm, giỏ, thanh toán | Nền đặc, lưới đều, ảnh lớn |
| Quản lý | `SELLER`, `ADMIN` | Ưu tiên bảng và bộ lọc, gần như không hiệu ứng |

- **Điểm nhận diện:** đường kích thước kiểu bản vẽ, nét mảnh màu `accent` kèm số cm màu `accent-strong`. Dùng ở thẻ sản phẩm, trang sản phẩm và phòng 3D.
- **Tỷ lệ màu:** khoảng 85% màn hình là trắng và xám nhạt.
- **Tách khối** bằng viền mảnh và khoảng trắng. Nền section xen kẽ `page` và `white`.
- **Kính mờ (glassmorphism)** chỉ dùng cho bảng nổi trên cảnh 3D. Nền bảng phải đủ đặc để chữ đạt 4.5:1.
- **Gradient:** không dùng trên nút, thẻ và nền trang.
- **Ảnh sản phẩm và ánh sáng 3D** giữ nền trung tính, không ám màu, để khách không nhìn sai màu vật liệu.
- **Chế độ tối:** không làm trong MVP, vì nền tối làm màu vật liệu trông khác đi và phải kiểm tra hai bộ màu.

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
- **Nút phụ (secondary):** nền `primary-100`, chữ `primary`.
- **Không dùng cho chữ:** `accent`, `primary-light`, `success`, `warning`, `danger`, `info`. Các màu này chỉ cho nét, viền, chấm và icon.
- **Không dùng màu thay chữ.** Trạng thái luôn có nhãn văn bản.
- **Trạng thái tương tác:**
  - **Vô hiệu hóa (`disabled`):** nền `surface`, chữ `muted`, viền `line`, con trỏ `not-allowed`, tắt hiệu ứng `hover`.
  - **Đang nhấn (`active`):** nút chính dùng `primary-950` (hoặc `scale(0.98)`), nút phụ dùng `primary-200`, nút nguy hiểm nhấn tối hơn 1 bậc.

**Ánh xạ tông màu huy hiệu theo [docs/business/enum.md](docs/business/enum.md):**

*(Tông trung tính dùng nền `surface`, chữ `muted`, viền `line`, chấm tròn `muted`.)*

| Enum | `success` | `warning` | `danger` | `info` | Trung tính (`muted`) |
| --- | --- | --- | --- | --- | --- |
| `UserStatus` | `ACTIVE` | — | `LOCKED` | — | — |
| `ShopApprovalStatus` | `APPROVED` | `PENDING_APPROVAL` | `REJECTED`, `SUSPENDED` | — | — |
| `ProductStatus` | `ACTIVE` | `PENDING_REVIEW` | `REJECTED` | — | `INACTIVE`, `DISCONTINUED` |
| `OrderStatus` | `COMPLETED`, `DELIVERED` | `PENDING_CONFIRMATION` | `CANCELLED`, `DELIVERY_FAILED` | `CONFIRMED`, `PREPARING`, `SHIPPING` | `RETURNED_TO_SELLER` |
| `PaymentStatus` | `PAID` | `PENDING` | `FAILED`, `EXPIRED` | `PARTIALLY_REFUNDED`, `REFUNDED` | `CANCELLED` |
| `RefundStatus` | `SUCCEEDED` | `PENDING` | `FAILED` | — | — |
| `ReturnRequestStatus` | `COMPLETED` | `PENDING` | `REJECTED` | `APPROVED`, `ITEM_RETURNED` | — |
| `DisputeStatus` | `RESOLVED` | — | `OPEN` | `UNDER_REVIEW` | `CLOSED` |
| `RoomSpaceStatus` | `CONFIRMED` | `PENDING_CONFIRMATION`, `NEEDS_MORE_INPUT` | `FAILED` | `CAPTURING`, `PROCESSING` | `DRAFT`, `DELETED` |

## 4. Typography

| Cấp | Dùng cho |
| --- | --- |
| Display | Tiêu đề hero, số liệu lớn |
| Headline | Tiêu đề trang |
| Title | Tên khối nội dung, tiêu đề hộp thoại, tên mục trên thẻ |
| Body | Nội dung, ô bảng, nút, ô nhập |
| Label | Nhãn form, huy hiệu, ghi chú, lỗi nhỏ |

- **Font:** Be Vietnam Pro, nguồn Google Fonts, nạp bằng `next/font/google` với subset `vietnamese` và `latin`. Chọn vì dấu tiếng Việt rõ, hợp với giao diện gần như toàn tiếng Việt.
- Dòng của Display cao 1.2 và Headline cao 1.3 để dấu chồng như "Ề", "Ộ" không chạm dòng trên.
- Font phải có đủ bộ ký tự tiếng Việt và hiển thị dấu rõ.
- `font-bold` chỉ cho tiêu đề trang, section và số liệu. Nút, nhãn, tiêu đề khối tối đa `font-semibold`.

## 5. Layout

<!-- Container rộng tối đa bao nhiêu, padding hai bên, layout theo vùng: trang công khai, khu người dùng, khu quản lý. Điều hướng trên điện thoại. -->

| Vùng | Máy tính | Điện thoại |
| --- | --- | --- |
| Trang chủ, phòng 3D | Tràn màn hình. Phòng 3D có bảng nổi bên phải | Tràn màn hình. Bảng nổi thành bảng kéo từ dưới lên |
| Mua sắm, tài khoản | Container tối đa 1280px | Một cột, riêng lưới sản phẩm theo quy tắc bên dưới |
| Quản lý `SELLER`, `ADMIN` | Thanh bên trái 248px, thu gọn được; nội dung tràn phần còn lại | Thanh bên mở dạng ngăn kéo |

- **Padding hai bên:** 16px trên điện thoại, 24px từ `md`, 32px từ `lg`.
- **Điều hướng trên điện thoại, khu mua hàng:** thanh dưới 5 mục gồm Trang chủ, Danh mục, Phòng 3D, Giỏ hàng, Tài khoản.
- **Ẩn thanh dưới** ở hai nơi:
  - Trong Phòng 3D, để chỗ cho bảng kéo từ dưới lên. Phải có nút quay lại luôn nhìn thấy được.
  - Ở bước thanh toán.
- **Trang sản phẩm trên điện thoại:** nút "Thêm vào giỏ" và "Thử trong phòng" nằm trong một thanh cố định ngay trên thanh dưới. Hai thanh không che nhau và không che nội dung cuối trang.
- **Lưới sản phẩm:** 2 cột ở 375px, 3 cột từ `md` (768px), 4 cột từ `xl` (1280px). Ở 320px vẫn giữ 2 cột nếu giá và tên không bị vỡ, nếu không thì về 1 cột.

- Khoảng cách theo thang `spacing` ở frontmatter.
- Nút và ô nhập cao tối thiểu 44px.

## 6. Độ nổi

- **Viền trước, bóng sau:** khối tĩnh tách bằng viền `line`. Bóng dành cho tương tác và lớp nổi.
- `shadow.card` cho header khi cuộn, `shadow.card-hover` cho hộp thoại, dropdown, toast, thẻ khi hover, `shadow.raised` cho khối nổi bật dùng tiết chế.
- Không tự chế bóng, không dùng `shadow-sm`, `shadow-md`, `shadow-lg` mặc định của Tailwind.

## 7. Bo góc

| Thành phần | Token |
| --- | --- |
| Nút chính, chip lọc | `rounded.full` |
| Nút phụ, ô nhập | `rounded.control` |
| Thẻ, panel, toast | `rounded.card` |
| Hộp thoại, khối lớn nổi bật | `rounded.dialog` |
| Huy hiệu, avatar, nút tròn | `rounded.full` |

Càng lớn và càng nổi thì bo càng nhiều, không vượt `rounded.dialog`. Riêng `rounded.full` chỉ dùng cho các thành phần ghi trong bảng.

## 8. Icon

- **Bộ icon duy nhất:** `lucide-react`, nét 1.5px.
- Cỡ 16 trong nút và chữ, 20 mặc định, 24 cho tiêu đề và trạng thái rỗng.
- Icon cho nút nào phải ghi trong spec trang. Spec không ghi thì không thêm. Không dùng emoji làm icon.

## 9. Component

<!-- Danh sách component dùng chung khi đã có code: tên, đường dẫn, API chính, khi nào dùng. Agent phải dùng component có sẵn trước khi viết mới. -->

Component nền trong `FE_RendVyn/src/components/ui/`:

| Component | API chính | Dùng khi |
| --- | --- | --- |
| `Button` | `variant`: `primary`, `secondary`, `danger`; `size`: `default`, `icon`; `isLoading`, `asChild` | Mọi nút bấm |
| `Input`, `Label` | Thuộc tính HTML chuẩn, `aria-invalid` khi lỗi | Ô nhập trong form |
| `Select` | Thuộc tính HTML chuẩn của `<select>` | Chọn một giá trị từ danh sách ngắn, ví dụ danh mục, sắp xếp, biến thể |
| `Textarea` | Thuộc tính HTML chuẩn, `aria-invalid` khi lỗi | Nội dung nhiều dòng, ví dụ phản hồi, lý do báo cáo |
| `Badge` | `tone`: `success`, `warning`, `danger`, `info`, `neutral` | Huy hiệu trạng thái, tông lấy từ `src/constants/statuses.ts` |
| `Card` | `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Khối nội dung tĩnh |
| `Dialog` | `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter` | Hộp thoại |
| `Sheet` | `side`: `right`, `left`, `bottom` | Bảng trượt, ngăn kéo |
| `Skeleton` | Kích thước qua `className` | Trạng thái đang tải |

Component ghép trong `FE_RendVyn/src/components/common/`:

| Component | API chính | Dùng khi |
| --- | --- | --- |
| `LoadingSkeleton` | `variant`: `list`, `card`, `table`; `count` | Khung chờ của danh sách, lưới thẻ, bảng |
| `EmptyState` | `icon`, `title`, `description`, `action` | Danh sách rỗng |
| `ErrorState` | `error`, `onRetry`, `isRetrying` | Gọi API lỗi, tự hiện `message` từ BE |
| `ConfirmDialog` | `open`, `onOpenChange`, `variant`: `primary`, `danger`; `isLoading`, `onConfirm` | Xác nhận hành động quan trọng |
| `StatusBadge` | `type` (ví dụ `order`), `status` | Huy hiệu cho 9 enum ở mục 3 |
| `MediaImage` | `src`, `alt`, `loading`; tỷ lệ khung qua `className` | Ảnh sản phẩm, đánh giá; thiếu ảnh hoặc tải lỗi thì giữ khung trung tính |
| `NumberField` | `label`, `error`, còn lại như `Input` | Ô nhập số nguyên có nhãn và lỗi ngay bên dưới |
| `Pagination` | `page`, `totalPages`, `onPageChange`, `isLoading` | Chuyển trang của danh sách, tự ẩn khi chỉ có một trang |

Khung trang nằm trong `FE_RendVyn/src/components/layout/`: `ShopLayout`, `AccountLayout`, `DashboardLayout` và guard ở `RouteGuards.tsx`. Toast gọi qua `useToast()`.

**Trạng thái bắt buộc cho mọi danh sách, form, khối gọi API:**

| Trạng thái | Yêu cầu |
| --- | --- |
| Đang tải | Skeleton đúng hình khối thật, không chỉ một spinner giữa trang |
| Rỗng | Câu giải thích và hành động tiếp theo nếu có |
| Lỗi | Thông báo lấy từ BE, nút Thử lại |
| Đang gửi | Nút `disabled` kèm trạng thái loading, chống bấm đúp |
| Thành công | Toast hoặc cập nhật ngay trên giao diện |

**Quy ước dữ liệu cực đại, media lỗi và điều hướng form:**

- **Tên dài và bảng lớn:** tên sản phẩm trên thẻ/danh sách cắt tối đa 2 dòng (`line-clamp-2`), hiển thị đầy đủ qua thuộc tính `title` hoặc tại trang chi tiết; danh sách/bảng nhiều dòng phân trang theo [api-conventions.md](docs/api-spec/api-conventions.md).
- **Ảnh hoặc mô hình 3D lỗi tải:** hiển thị khung giữ nguyên tỷ lệ nền `surface`, viền `line` kèm icon `lucide-react` trung tính, không làm vỡ lưới sản phẩm.
- **Quay lại hoặc làm mới (`Back`/`F5`) ở form nhiều bước:** luồng `/checkout` chống gửi trùng đơn bằng `idempotencyKey` theo `BR-ORDER-03`; các bước chưa gửi của `/checkout` và `/rooms/new` giữ nháp tạm ở state/session phía client cho tới khi xác nhận gửi.

## 10. Chuyển động

<!-- Thư viện, dải thời lượng, danh sách preset có tên, vùng nào được dùng chuyển động nào. -->

**Thư viện:** `framer-motion` cho giao diện. Chuyển động trong cảnh 3D phụ thuộc thư viện 3D, đang ở mục "Chưa chốt" của [STACK.md](STACK.md).

| Preset | Thời lượng | Dùng ở đâu |
| --- | --- | --- |
| `fade` | 150ms | Dropdown, tooltip, đổi trạng thái, mọi vùng |
| `lift` | 200ms | Thẻ sản phẩm khi hover, nhấc 2px |
| `slide-panel` | 250ms | Giỏ hàng, bộ lọc, bảng kéo từ dưới lên |
| `added` | 200ms | Phản hồi khi thêm vào giỏ |
| `reveal` | 600ms | Khối hiện ra khi cuộn, chỉ ở trang chủ |
| `scene` | Theo vị trí cuộn | Cảnh kể chuyện ở trang chủ |

- **Trang chủ:** được dùng mọi preset. Hiện ảnh tĩnh trước rồi mới nạp 3D, luôn có nút "Bỏ qua", bản nhẹ hơn trên điện thoại. Giữ `LCP < 2.5s` theo [yêu cầu phi chức năng](docs/architecture/non-functional-requirements.md).
- **Trang mua sắm:** chỉ dùng preset từ 150 đến 250ms.
- **Trang quản lý:** chỉ dùng `fade` và `slide-panel`.
- Khi hệ điều hành bật giảm chuyển động: `reveal` và `scene` thay bằng ảnh tĩnh, preset còn lại chỉ đổi độ mờ.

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

**Riêng dự án:**

- Không dùng phong cách neon, viễn tưởng hay khối trang trí vô nghĩa.
- Không để giao diện lạnh như bệnh viện hay phần mềm văn phòng: luôn có ảnh chất liệu thật ở trang công khai.
- Không để 3D chặn việc xem và mua hàng.
- Không phủ màu hay bộ lọc lên ảnh sản phẩm.
