# Checklist chọn công nghệ

Danh sách hạng mục cần chốt ở giai đoạn 2, mỗi hạng mục có các phương án kèm khi nào hợp và đánh đổi. Người dùng chọn, agent không chọn thay. Kết quả ghi vào [STACK.md](../../STACK.md), lựa chọn lớn có thêm ADR trong [docs/dev-logs/adr/](../dev-logs/adr/).

Cột **Preset** đánh dấu lựa chọn của preset [React + Express + Prisma](presets/react-express-prisma.md). Dùng preset thì chỉ cần xem lại những hạng mục muốn đổi.

Hạng mục có dấu **ADR** là lựa chọn lớn: khó đổi về sau, cần ghi ADR.

## A. Cấu trúc repo và kiến trúc tổng thể · ADR

| Phương án | Preset | Hợp khi | Đánh đổi |
| --- | :---: | --- | --- |
| SPA và API là 2 project npm riêng trong một repo | ✓ | Nhóm chia rõ người làm FE, người làm BE; deploy FE và BE ở hai nơi | Kiểu dữ liệu và hằng số không dùng chung được, phải giữ khớp bằng tài liệu |
| Monorepo có workspaces, ví dụ npm hoặc pnpm workspaces | | Muốn chia sẻ type, hằng số, validator giữa FE và BE | Cấu hình build và CI phức tạp hơn |
| Framework fullstack như Next.js | | Cần SEO, render phía server, một nơi deploy | Ranh giới FE và BE mờ, khó chia việc theo vùng, rules agent khó tách |

Kiến trúc trong BE: modular monolith phân tầng route → controller → service → repository là mặc định của preset. Microservices không hợp với quy mô đồ án.

## B. Ngôn ngữ · ADR

| Phương án | Preset | Hợp khi | Đánh đổi |
| --- | :---: | --- | --- |
| JavaScript: FE dùng JSX, BE dùng CommonJS | ✓ | Nhóm chưa quen TypeScript, cần làm nhanh | Lỗi kiểu chỉ lộ khi chạy; agent dễ đoán sai dạng dữ liệu hơn |
| TypeScript cả FE và BE | | Dự án dài hơi, nhiều người, muốn bắt lỗi sớm | Mất thời gian học và cấu hình; build BE thêm một bước |
| BE dùng ESM thay CommonJS | | Muốn cú pháp `import` thống nhất với FE | Một số thư viện cũ và cách cấu hình test phải chỉnh thêm |

## C. Frontend

| Hạng mục | Preset | Phương án khác | Ghi chú |
| --- | --- | --- | --- |
| Framework · ADR | React 19 + Vite, SPA | Next.js; Vue 3 + Vite | Vite khởi động và build nhanh, hợp SPA không cần SEO |
| Styling | Tailwind CSS 4, plugin `@tailwindcss/vite` | CSS Modules; styled-components | Tailwind 4 khai báo token trong CSS, không cần `tailwind.config.js` |
| Router | React Router 7 | TanStack Router | |
| Server state | TanStack Query 5 | SWR; tự viết `useEffect` | Có cache, tự refetch, trạng thái loading và error sẵn |
| Gọi HTTP | axios, một `axiosClient` dùng chung | `fetch` | axios có interceptor để gắn token và tự refresh |
| Form và validate | react-hook-form + zod | Formik + yup | zod dùng được cả FE và BE |
| Thư viện UI | Tự viết component trong `components/ui` | shadcn/ui; MUI; Ant Design | Tự viết thì giao diện riêng, đúng design system, nhưng tốn công |
| Icon | lucide-react | heroicons; react-icons | Chỉ chọn một bộ |
| Animation | framer-motion, chỉ preset nhẹ | Không dùng; CSS transition | |
| Ngày giờ | dayjs, locale `vi` | date-fns | |

## D. Backend

| Hạng mục | Preset | Phương án khác | Ghi chú |
| --- | --- | --- | --- |
| Runtime | Node.js LTS, preset dùng 24 | Bun; Deno | Ghi phiên bản vào `.nvmrc` hoặc `engines` |
| Framework · ADR | Express 5 | Fastify; NestJS; Hono | Express 5 tự bắt lỗi của handler `async`; NestJS có khung sẵn nhưng nặng |
| Validate | zod | joi; express-validator | Dùng chung schema với FE nếu chọn monorepo |
| ORM · ADR | Prisma 6 | Drizzle; TypeORM; SQL thuần | Prisma có migration và client sinh tự động; Drizzle nhẹ, gần SQL hơn |
| Bảo mật HTTP | helmet, cors, rate limit | | |
| Log | morgan kèm request id | pino | |

## E. Cơ sở dữ liệu · ADR

| Hạng mục | Preset | Phương án khác | Ghi chú |
| --- | --- | --- | --- |
| Loại CSDL | PostgreSQL | MySQL; MongoDB | Dữ liệu có quan hệ, cần transaction thì chọn SQL |
| Nơi chạy | Supabase, một DB dùng chung cả nhóm | Neon; mỗi người một DB local bằng Docker | DB dùng chung thì cấm reset và seed lại, chỉ một người chạy migration |
| Cache và rate limit | Redis tùy chọn, tắt được | Không dùng; cache trong RAM | Thiếu Redis hệ thống vẫn phải chạy được |

## F. Xác thực · ADR

| Phương án | Preset | Hợp khi | Đánh đổi |
| --- | :---: | --- | --- |
| JWT tự làm: access token ngắn hạn, refresh token xoay vòng | ✓ | Muốn hiểu và tự kiểm soát toàn bộ luồng | Phải tự lo thu hồi token, quên mật khẩu, xác minh email |
| Session cookie phía server | | Web một domain, muốn đơn giản | Khó khi FE và BE khác domain |
| Dịch vụ ngoài: Supabase Auth, Clerk, Firebase Auth | | Cần đăng nhập Google nhanh | Phụ thuộc bên ngoài; phân quyền vẫn phải tự làm |

Đi kèm: xác minh email và quên mật khẩu bằng OTP qua email trong preset; đăng nhập Google tùy chọn.

## G. Dịch vụ phụ trợ

| Hạng mục | Preset | Phương án khác | Ghi chú |
| --- | --- | --- | --- |
| Lưu file | Lưu local `uploads/`, đổi sang Cloudinary bằng biến môi trường | Supabase Storage; S3; Cloudflare R2 | File riêng tư như ảnh minh chứng chỉ đọc qua API có kiểm tra quyền |
| Email | nodemailer + SMTP: Gmail khi dev, Brevo khi deploy | Resend; SendGrid | Một số nơi deploy gói free chặn cổng SMTP 587 |
| Thanh toán · ADR | Chuyển khoản thủ công kèm VietQR và ảnh minh chứng | Không có; cổng VNPay, MoMo, Stripe | Cổng thanh toán cần đăng ký doanh nghiệp và xử lý webhook |
| AI · ADR | Lớp `config/ai.js` gọi Gemini hoặc dịch vụ tương thích OpenAI, có timeout và câu dự phòng | Không dùng AI; gọi thẳng một nhà cung cấp | Luôn có phương án khi AI lỗi |
| Realtime | Không dùng | Polling; SSE; Socket.IO | Thông báo dạng chuông chỉ cần polling hoặc refetch |

## H. Kiểm thử

| Hạng mục | Preset | Phương án khác | Ghi chú |
| --- | --- | --- | --- |
| FE | `npm run lint` và `npm run build` | Vitest + Testing Library | |
| BE | Script Node gọi HTTP vào server đang chạy | Vitest hoặc Jest kèm Supertest, chạy trên DB test riêng | Script gọi HTTP dễ viết nhưng ghi vào DB thật; DB dùng chung thì nên cân nhắc DB test riêng |
| E2E và kiểm tra giao diện | playwright-cli do agent điều khiển | Bộ test Playwright chạy trong CI | playwright-cli đã có skill trong `.claude/skills/` |

## I. Triển khai và công cụ

| Hạng mục | Preset | Phương án khác | Ghi chú |
| --- | --- | --- | --- |
| Deploy FE · ADR | Vercel | Netlify; Cloudflare Pages | |
| Deploy BE · ADR | Render | Railway; Fly.io; VPS | Gói free của Render ngủ khi không có truy cập, lần gọi đầu chậm |
| Chạy local | Docker Compose cho BE, DB phụ, Redis | Chạy thẳng bằng `npm run dev` | |
| CI | GitHub Actions: lint, build, test, gitleaks | GitLab CI | |
| Review PR | Người duyệt kèm bot review tùy chọn | | |
| Nguồn chuẩn tài liệu API | Markdown `docs/api-spec/api-spec.md` | OpenAPI YAML, mẫu ở `docs/api-spec/openapi-template.yaml` | Markdown dễ đọc và dễ sửa cho cả người và agent; OpenAPI sinh được Swagger UI và client tự động |
| Package manager | npm | pnpm; yarn | |
| Định dạng code | Prettier + ESLint | Biome | |
