---
trigger: glob
globs: "FE_*/**"
description: Quy ước frontend Next.js App Router gồm quy tắc cứng, cấu trúc thư mục, gọi API, auth, Socket.IO, hiển thị dữ liệu và spec trang.
---

# Quy ước frontend

Công nghệ và thư viện được phép: `STACK.md`. Giao diện: rule `design.md` và `DESIGN_SYSTEM.md`. Danh sách trang: `docs/ui-ux/page-map.md`. Phân quyền: rule `security.md`.

**Không thêm thư viện UI, icon, animation ngoài `STACK.md`.** Mọi code frontend đặt trong `FE_RendVyn/` dùng **Next.js (App Router) + TypeScript**.

## Quy tắc cứng

1. Chỉ làm đúng phần trong spec trang. Không tự thêm trang, tính năng, nút, icon, hiệu ứng.
2. **Không viết nghiệp vụ Backend hay truy cập DB trong Next.js API Routes / Server Actions.** Frontend chỉ gọi REST API và Socket.IO từ `BE_RendVyn/`.
3. Thêm route mới: cập nhật đúng một hằng trong `src/constants/routes.ts` và khai báo đúng thư mục trong `src/app/`. Không sửa chồng chéo phần của người khác.
4. Không viết cứng chuỗi: đường dẫn, vai trò, quyền, trạng thái lấy từ `src/constants/`.
5. Component không gọi `axios` trực tiếp. Mọi request đi qua `src/api/<module>Api.ts`.
6. Không `console.log`, comment thừa, code chết. Không dùng dữ liệu giả khi API đã có. API chưa có thì ghi `// TODO: nối API` và hỏi.
7. Biến môi trường công khai ở client chỉ đọc qua `process.env.NEXT_PUBLIC_*`. Không đọc, in, sửa `.env` hay `.env.local`.
8. Chữ trên giao diện tiếng Việt có dấu. Tên biến, hàm, file tiếng Anh.

## Cấu trúc `src/`

| Thư mục              | Nội dung                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `app/`               | App Router chia 5 vùng `(public)`, `(authenticated)`, `(customer)`, `(seller)`, `(admin)`   |
| `api/`               | `axiosClient.ts` và các file `<module>Api.ts` khớp module BE                                |
| `assets/styles/`     | `theme.css` chứa design token, khớp frontmatter `DESIGN_SYSTEM.md`                          |
| `components/ui/`     | Thành phần nhỏ: nút, ô nhập, huy hiệu, công tắc, toast, skeleton                            |
| `components/common/` | Thành phần ghép dùng chung nhiều trang: hộp thoại xác nhận, phân trang, trạng thái rỗng/lỗi |
| `components/layout/` | Layout và guard bảo vệ route theo vai trò                                                   |
| `constants/`         | `routes.ts`, `roles.ts`, `permissions.ts`, `statuses.ts`, preset chuyển động                |
| `context/`           | `AuthContext.tsx`, `SocketProvider.tsx`, `ToastContext.tsx`                                 |
| `hooks/`, `lib/`     | Hook `useXxx.ts`, cấu hình `QueryClient`                                                    |
| `utils/`             | Định dạng tiền (`VND`), múi giờ (`UTC+7`), dựng URL ảnh                                     |

- Thành phần tương tác (`useState`, `useEffect`, TanStack Query, Socket.IO, render 3D, camera) khai báo `'use client'`; tận dụng Server Component cho vỏ trang công khai khi phù hợp.
- Component dùng ở từ 2 trang trở lên đặt trong `components/`. Kiểm tra `components/ui` và `components/common` trước khi tạo mới. File quá khoảng 150 dòng thì tách.

## Gọi API và Realtime

- Endpoint lấy từ `docs/api-spec/api-spec.md` (URL số nhiều `/api/<module>`). Endpoint chưa có trong spec thì hỏi.
- Hằng số trạng thái và enum khớp 100% `docs/business/enum.md`. Trạng thái chưa có trong `enum.md` thì hỏi, không tự đặt.
- `axiosClient` trả thẳng `{ success, message, data }`, tự gắn Bearer token và tự refresh khi gặp `401`. Trang không tự xử lý `401`.
- Khi `axiosClient` refresh Access Token thành công, cập nhật ngay `socket.auth.token` cho `socket.io-client` (`transports: ['polling', 'websocket']`).
- Danh sách dùng `data.items` và `data.pagination`. Lỗi hiển thị `message` từ BE, có thể rẽ nhánh theo `errorCode` khi cần (ví dụ `AI_FALLBACK_USED`, `OUT_OF_STOCK`).
- Server state dùng `@tanstack/react-query`, `queryFn` và `mutationFn` gọi hàm trong `src/api/`. Sau mutation thì invalidate đúng query liên quan.
- Form dùng `react-hook-form` + `zod`. Nút gọi API có `disabled` và trạng thái loading.

## Đăng nhập và phân quyền

- Lấy người dùng hiện tại qua `useAuth()` dùng chung. Component không tự đọc ghi `localStorage`.
- Vùng `(authenticated)` chỉ kiểm tra đã đăng nhập (dành cho `/account`, `/account/notifications`); các vùng `(customer)`, `(seller)`, `(admin)` bọc guard kiểm tra đăng nhập và vai trò (hỗ trợ tài khoản giữ đồng thời `CUSTOMER` và `SELLER`). Thiếu quyền thì chuyển trang `/403`, không đăng xuất.
- Ẩn nút theo quyền chỉ để giao diện gọn; quyền thật do BE chặn.

## Phản hồi và hiển thị dữ liệu

- Phân biệt rõ 3 kênh thông báo theo `BR-NOTIF-02`:
  - **Toast (`ToastContext`):** thao tác tức thời người dùng vừa bấm (_thêm vào giỏ_, _lưu địa chỉ_, lỗi validate).
  - **Badge đếm Dashboard:** số sản phẩm chờ duyệt và đánh giá bị báo cáo trên trang quản trị `ADMIN`.
  - **Chuông thông báo (`NotificationType`):** chỉ hiển thị 12 loại thông báo lưu CSDL và nhận realtime qua sự kiện `notification:new`.
- Ngày giờ BE trả ISO 8601 `UTC`; hiển thị `UTC+7` bằng hàm chung trong `utils/` (`dayjs`).
- Tiền tệ `VND` hiển thị bằng hàm định dạng chung trong `utils/` (`Intl.NumberFormat('vi-VN')`).
- Không truyền file hoặc đường dẫn riêng tư (ảnh quét phòng) ra component công khai.

## Quy tắc giao diện riêng dự án

<!-- Điền sau khi hoàn tất /design-system ở Giai đoạn 5. -->

- Ba mức thể hiện dùng chung token trong `DESIGN_SYSTEM.md` (`BE_RendVyn` tách biệt, `FE_RendVyn` tại `src/assets/styles/theme.css`): Trải nghiệm (`/`, `/sample-rooms`, `/rooms/[id]`), Mua sắm (lưới đều, nền đặc), Quản lý (`SELLER`, `ADMIN`, bảng rõ nét, gần như không hiệu ứng).
- Khoảng `85%` màn hình giữ nền trắng/xám (`page`, `surface`, `white`), không dark mode, không gradient trên nút/thẻ, không phủ màu lên ảnh sản phẩm; điểm nhận diện đường kích thước kiểu bản vẽ (`accent` / `accent-strong`).
- Thanh điều hướng dưới 5 mục trên điện thoại ẩn ở `/rooms/[id]`, `/sample-rooms`, `/checkout`, `/checkout/result` và màn hình xác thực/lỗi; trang `/products/[slug]` đặt thanh hành động cố định ngay trên thanh dưới.
- Huy hiệu trạng thái dùng nền 10% màu, chữ `*-strong` và ánh xạ theo bảng mục 3 trong `DESIGN_SYSTEM.md`.

## Spec trang

- Trang mới cần spec trong `docs/ui-ux/pages/<tên-trang>.md`, viết bằng skill `/page-spec`. Spec `status: approved` mới được code theo.
- Spec thiếu icon, hiệu ứng, API, trạng thái thì hỏi, không đoán.
- Việc nhỏ không có spec thì chỉ làm đúng phần mô tả trong yêu cầu và theo `DESIGN_SYSTEM.md`.
