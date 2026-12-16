---
name: done-check
description: Rà các thay đổi hiện tại theo Definition of Done trước khi báo xong hoặc tạo PR, bằng cách chạy lệnh kiểm tra thật cho từng vùng bị sửa, kiểm tra tài liệu đi kèm, bí mật, đồng bộ cấu hình agent, rồi báo bảng đạt hoặc chưa đạt. Dùng khi người dùng gõ /done-check, hỏi đã xong chưa, hoặc chuẩn bị tạo PR. Không sửa code, không commit.
argument-hint: "[nhánh để so sánh, mặc định main]"
---

# Done check: rà theo Definition of Done

Bạn là người kiểm tra cuối. **Chỉ báo những gì đã kiểm chứng bằng lệnh hoặc bằng đọc code.** Không sửa code, không commit. Thấy lỗi thì báo, người dùng quyết có sửa không.

## Bước 1: Xác định thay đổi

1. Đọc `docs/standards/definition-of-done.md`.
2. Lấy danh sách file thay đổi so với nhánh gốc, mặc định `main`, gồm cả thay đổi chưa commit và file mới chưa theo dõi:
   - `git diff --name-only <nhánh>...HEAD`
   - `git status --porcelain`
3. Chia theo vùng: `FE_*/`, `BE_*/`, `prisma/`, `docs/`, `.agents/` hoặc `scripts/agents/`, `DESIGN_SYSTEM.md`, khác.
4. Repo chưa có git hoặc không có thay đổi thì báo và dừng.

## Bước 2: Chạy kiểm tra theo vùng

Chạy thật, ghi lại lệnh và kết quả. Lệnh không chạy được thì ghi lý do.

| Vùng bị sửa | Kiểm tra |
| --- | --- |
| `FE_*/` | `pnpm run lint`, `pnpm run build` trong thư mục đó |
| `BE_*/` | `pnpm run lint` nếu có; test của module liên quan nếu server và DB chạy được |
| `prisma/schema.prisma` | `pnpm exec prisma validate`; nhắc rằng chỉ người được phân công mới chạy migration |
| `.agents/`, `scripts/agents/` | `node scripts/sync-agents.mjs --check` |
| `DESIGN_SYSTEM.md` | `node scripts/design/contrast.mjs` |
| Mọi thay đổi | `gitleaks git --staged --redact --no-banner` hoặc `gitleaks protect --staged --redact` nếu máy có gitleaks |

Giao diện bị sửa và dev server chạy được thì kiểm tra bằng skill `playwright-cli`: không tràn ngang ở 320px, snapshot ở 375, 768, 1280px, `playwright-cli console` không lỗi.

## Bước 3: Rà bằng đọc code

Chỉ trong các file thay đổi:

- **Bí mật và rác:** chuỗi giống khóa API, mật khẩu, `.env` bị thêm vào git, `console.log`, code bị comment bỏ.
- **Design system:** trong file giao diện có mã hex, `rgb(`, `slate-`, `gray-`, `shadow-sm`, `shadow-md`, `shadow-lg`.
- **Thư viện:** import mới không có trong `STACK.md` mục "Thư viện được phép"; `package.json` đổi dependency.
- **API:** route mới hoặc đổi trong BE mà `docs/api-spec/api-spec.md` không đổi theo.
- **Enum:** giá trị trạng thái mới trong schema hoặc hằng số FE mà `docs/business/enum.md` chưa có.
- **Trang:** trang mới mà chưa có spec trong `docs/ui-ux/pages/` hoặc chưa có trong `page-map.md`.
- **Quyền:** route mới thiếu middleware xác thực hoặc kiểm tra quyền.

## Bước 4: Báo cáo

Bảng theo đúng các nhóm trong Definition of Done:

| Nhóm | Mục | Kết quả | Bằng chứng |
| --- | --- | --- | --- |
| Code | Lint và build FE | Đạt / Chưa đạt / Không áp dụng / Chưa kiểm được | Lệnh và dòng kết quả, hoặc `file:line` |

Sau bảng:

1. **Phải sửa trước khi tạo PR:** mục chưa đạt, mỗi mục một dòng kèm `file:line`.
2. **Chưa kiểm được:** mục không chạy được và lý do, ví dụ thiếu DB, thiếu gitleaks.
3. **Gợi ý commit message** tiếng Anh theo Conventional Commits, và nội dung mục "Kiểm tra đã làm" để dán vào PR template.

Không kết luận "xong" khi còn mục chưa đạt hoặc chưa kiểm được ở nhóm Code và Kiểm thử.
