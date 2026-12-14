# Preset: React + Express + Prisma

Stack đã chạy thật ở dự án RoadStudy, dùng làm điểm xuất phát cho [STACK.md](../../../STACK.md). Chọn preset thì chỉ cần xem lại hạng mục muốn đổi trong [decision-checklist.md](../decision-checklist.md).

Phiên bản lấy theo RoadStudy tháng 12/2026. Khi khởi tạo dự án mới, kiểm tra bản ổn định mới nhất và ghi phiên bản thật vào `STACK.md`.

## Tổng quan

| Phần | Công nghệ |
| --- | --- |
| Repo | Hai project npm riêng `FE_<Tên>/` và `BE_<Tên>/`, không có workspace gốc |
| Frontend | React 19, Vite, JSX, Tailwind CSS 4, React Router 7, TanStack Query 5, axios, react-hook-form + zod, dayjs, lucide-react, framer-motion |
| Backend | Node.js 24, Express 5, CommonJS, Prisma 6, zod, jsonwebtoken, bcrypt, multer, nodemailer, helmet, cors, morgan |
| CSDL | PostgreSQL trên Supabase, một DB dùng chung cả nhóm |
| Cache | Redis tùy chọn: để trống `REDIS_URL` là tắt, hệ thống vẫn chạy |
| Lưu file | `STORAGE_DRIVER=local` lưu `uploads/`, hoặc `cloudinary` |
| Email | SMTP qua nodemailer: Gmail khi dev, Brevo khi deploy |
| AI | `config/ai.js` gọi Gemini hoặc dịch vụ tương thích OpenAI, có timeout và câu dự phòng |
| Thanh toán | Chuyển khoản thủ công kèm VietQR và ảnh minh chứng riêng tư |
| Deploy | FE trên Vercel, BE trên Render, DB trên Supabase |
| Local | Docker Compose ở thư mục gốc |
| CI | GitHub Actions |

## Cấu trúc thư mục

```text
BE_<Tên>/
  prisma/        schema.prisma, migrations/, seed.js
  src/
    routes/        <module>Routes.js
    controllers/   <module>Controller.js
    services/      <module>Service.js
    repositories/  <module>Repository.js
    validators/    <module>Validator.js
    middlewares/   xác thực, phân quyền, validate, upload, rate limit, xử lý lỗi
    config/        database, ai, storage
    utils/         AppError, response, pagination, jwt, hash
    app.js         mount /api/<module>
  tests/         <module>.test.js

FE_<Tên>/
  src/
    api/           axiosClient.js, <module>Api.js
    assets/styles/ theme.css chứa design token
    components/    ui/, common/, layout và guard
    constants/     routes, roles, permissions, statuses
    context/       AuthContext, ToastContext
    hooks/  lib/  pages/  routes/AppRoutes.jsx  utils/

docs/            tài liệu ở gốc repo: api-spec/api-spec.md, business/enum.md, ...
```

## Quy ước đi kèm

Giai đoạn 4 sẽ biến các quy ước này thành `.agents/rules/backend.md` và `.agents/rules/frontend.md`.

**Backend**

- Phân tầng route → controller → service → repository. Controller không chứa nghiệp vụ. Chỉ repository gọi Prisma, ngoại lệ là service mở `prisma.$transaction`.
- Mỗi module đúng 5 file theo tầng: route, controller, service, repository, validator.
- Response thống nhất `{ success, message, data }`. Danh sách trả `data.items` và `data.pagination`.
- Lỗi nghiệp vụ ném `AppError(message, status)`. Middleware xử lý lỗi ánh xạ mã lỗi Prisma sang HTTP.
- Mọi route quản trị kiểm tra cả vai trò lẫn quyền chức năng ở BE.
- Ghi nhiều bảng thì bọc transaction. Gửi thông báo và email nằm ngoài transaction, lỗi không làm hỏng nghiệp vụ chính.

**Frontend**

- Component không gọi axios trực tiếp, mọi request đi qua `src/api/<module>Api.js`.
- `axiosClient` tự gắn Bearer token và tự refresh khi gặp 401.
- Không viết cứng chuỗi: đường dẫn, vai trò, quyền, trạng thái lấy từ `src/constants/`.
- Server state dùng TanStack Query, form dùng react-hook-form + zod.
- Mọi danh sách và form có đủ trạng thái đang tải, rỗng, lỗi.
- Màu và khoảng cách lấy từ token trong `theme.css`, không viết mã màu trực tiếp.

**CSDL**

- Chỉ một người được sửa `schema.prisma` và chạy migration, sau đó báo cả nhóm.
- Cấm `prisma migrate reset` và seed lại trên DB dùng chung.
- Dữ liệu đã phát sinh quan hệ thì ẩn bằng trạng thái thay vì xóa cứng.

## Điểm yếu đã biết

Ghi lại để cân nhắc khi chốt `STACK.md`:

- **JavaScript không có kiểu:** agent và người dễ truyền sai dạng dữ liệu giữa các tầng. Dự án dài hơi nên cân nhắc TypeScript.
- **Test BE ghi vào DB dùng chung:** script test gọi HTTP vào server thật nên tạo dữ liệu rác trên DB của cả nhóm. Nên có DB test riêng hoặc dùng Vitest kèm Supertest.
- **Hằng số trùng ở hai nơi:** enum và trạng thái phải giữ khớp tay giữa FE `constants/` và BE, tài liệu `enum.md` là nguồn chuẩn.
- **Render gói free ngủ:** lần gọi đầu sau một thời gian không có truy cập mất vài chục giây. Khi demo nên gọi trước để đánh thức.
