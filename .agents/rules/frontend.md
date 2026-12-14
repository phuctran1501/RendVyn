---
trigger: glob
globs: "FE_*/**"
description: Quy ước frontend gồm quy tắc cứng, cấu trúc thư mục, gọi API, auth và phân quyền, hiển thị dữ liệu, spec trang.
---

# Quy ước frontend

Công nghệ và thư viện được phép: `STACK.md`. Giao diện: rule `design.md` và `DESIGN_SYSTEM.md`. Danh sách trang: `docs/ui-ux/page-map.md`. Phân quyền: rule `security.md`.

Quy ước dưới đây là của preset React + Express + Prisma. **Không thêm thư viện UI, icon, animation ngoài `STACK.md`.**

## Quy tắc cứng

1. Chỉ làm đúng phần trong spec trang. Không tự thêm trang, tính năng, nút, icon, hiệu ứng.
2. Thêm trang: đúng một dòng trong file khai báo route và một hằng trong file hằng số route. Không đụng dòng của người khác.
3. Không viết cứng chuỗi: đường dẫn, vai trò, quyền, trạng thái lấy từ `src/constants/`.
4. Component không gọi axios trực tiếp. Mọi request đi qua `src/api/<module>Api.js`.
5. Không `console.log`, comment thừa, code chết. Không dùng dữ liệu giả khi API đã có. API chưa có thì ghi `// TODO: nối API` và hỏi.
6. Biến môi trường chỉ đọc qua `import.meta.env.VITE_*`. Không đọc, in, sửa `.env`.
7. Chữ trên giao diện tiếng Việt có dấu. Tên biến, hàm, file tiếng Anh.

## Cấu trúc `src/`

| Thư mục | Nội dung |
| --- | --- |
| `api/` | `axiosClient.js` và một file `<module>Api.js` cho mỗi module BE |
| `assets/styles/` | `theme.css` chứa token, khớp frontmatter `DESIGN_SYSTEM.md` |
| `components/ui/` | Thành phần nhỏ: nút, ô nhập, huy hiệu, công tắc, toast, skeleton |
| `components/common/` | Thành phần ghép dùng ở nhiều trang: hộp thoại xác nhận, phân trang, trạng thái rỗng và lỗi |
| `components/` | Layout và guard bảo vệ route |
| `constants/` | `routes`, `roles`, `permissions`, `statuses`, preset chuyển động |
| `context/` | Đăng nhập, toast |
| `hooks/`, `lib/` | Hook `useXxx.js`, cấu hình query client |
| `pages/` | Nhóm theo vai trò; trang dùng chung nhiều vai trò để ở gốc |
| `utils/` | Định dạng tiền và ngày giờ, kiểm tra quyền, lưu token |

- Component dùng ở từ 2 trang trở lên đặt trong `components/`. Chỉ một trang dùng thì để cạnh trang đó.
- Kiểm tra `components/ui` và `components/common` trước khi tạo mới. Không tạo bản trùng chức năng.
- Một file một component, PascalCase trùng tên file. Function component và hooks. Quá khoảng 150 dòng thì tách.

## Gọi API

- Endpoint lấy từ `docs/api-spec/api-spec.md`. Đọc method, URL, body, response, lỗi, quyền trước khi viết hàm. Endpoint chưa có trong spec thì hỏi.
- Hằng số trạng thái khớp `docs/business/enum.md`. Trạng thái chưa có trong `enum.md` thì hỏi, không tự đặt.
- `axiosClient` trả thẳng `{ success, message, data }`, tự gắn token, tự refresh khi gặp 401. Trang không tự xử lý 401.
- Danh sách dùng `data.items` và `data.pagination`. Lỗi hiển thị `message` từ BE, không tự bịa.
- Server state dùng TanStack Query, `queryFn` và `mutationFn` gọi hàm trong `src/api/`. Sau mutation thì invalidate đúng query liên quan.
- Form dùng react-hook-form và zod. Nút gọi API có `disabled` và trạng thái loading.

## Đăng nhập và phân quyền

- Lấy người dùng hiện tại qua hook đăng nhập dùng chung. Component không tự đọc ghi `localStorage`.
- Trang riêng vai trò bọc guard theo vai trò. Trang cần quyền chức năng dùng guard theo quyền. Thiếu quyền thì chuyển trang 403, không đăng xuất.
- Ẩn nút theo quyền chỉ để giao diện gọn. BE vẫn phải chặn.

## Hiển thị dữ liệu

- Ngày giờ BE trả ISO UTC. Hiển thị theo múi giờ của sản phẩm bằng hàm trong `utils/`, không tự format trong component.
- Tiền hiển thị bằng hàm định dạng chung trong `utils/`.
- Đường dẫn file tải lên đi qua hàm dựng URL chung. File riêng tư tải bằng request có token, không đặt thẳng vào `<img src>`.

## Quy tắc giao diện riêng dự án

<!-- Điền khi có quy tắc đã chốt cho riêng dự án, ví dụ "mọi bộ lọc có nút Tất cả đứng đầu". -->

_Chưa có._

## Spec trang

- Trang mới cần spec trong `docs/ui-ux/pages/<tên-trang>.md`, viết bằng skill `/page-spec`. Spec `status: approved` mới được code theo.
- Spec thiếu icon, hiệu ứng, API, trạng thái thì hỏi, không đoán.
- Việc nhỏ không có spec thì chỉ làm đúng phần mô tả trong yêu cầu và theo `DESIGN_SYSTEM.md`.
