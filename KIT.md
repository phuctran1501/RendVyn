# KIT.md: Hướng dẫn dùng bộ khung

Bộ khung dựng dự án web fullstack từ con số không: chốt nghiệp vụ, chọn công nghệ, thiết kế kiến trúc, rồi sinh hệ thống agent và quy chuẩn giao diện **từ chính các quyết định đó**. Nền tảng chính là **Antigravity**, Claude Code được hỗ trợ đầy đủ song song từ cùng một nguồn.

## Nguyên tắc

1. **Quyết định trước, code sau.** Mỗi giai đoạn sinh ra tài liệu mà giai đoạn sau dùng tiếp.
2. **Người dùng quyết định, agent hỏi và ghi lại.** Agent không tự chọn nghiệp vụ, công nghệ hay màu sắc.
3. **Tài liệu có trạng thái.** `status: draft` là đang soạn, `status: approved` là yêu cầu chính thức. Chỉ người dùng được duyệt.
4. **Rule cho agent được rút gọn từ tài liệu đã duyệt**, không viết chung chung từ đầu.
5. **Chặn thật thay vì chỉ dặn.** Lệnh nguy hiểm bị chặn bằng permissions, không chỉ bằng lời dặn trong markdown.

## Các giai đoạn

| #   | Giai đoạn                 | Kết quả chính                                                               | Công cụ                 | Trạng thái kit |
| --- | ------------------------- | --------------------------------------------------------------------------- | ----------------------- | -------------- |
| 0   | Khung của bộ kit          | `KIT.md`, `AGENTS.md`, `CLAUDE.md`, quy ước `status`                        |                         | Đã có          |
| 1   | Chốt nghiệp vụ            | `PRODUCT.md`, `business-rules.md`, `enum.md`, `rbac-matrix.md`, user stories | `/kickoff`, `/challenge` | Đã có         |
| 2   | Chọn công nghệ            | `STACK.md`, ADR cho từng lựa chọn lớn                                        | `/tech-decision`, `/challenge` | Đã có   |
| 3   | Kiến trúc                 | `system-architecture.md`, `api-spec.md`, `database-design.md`, sơ đồ         | `/architecture`, `/adr`, `/new-module`, `/challenge` | Đã có |
| 4   | Hệ thống agent            | `.agents/rules`, `skills`, `agents`, `hooks.json`; `.claude/` sinh tự động   | `sync-agents.mjs`       | Đã có          |
| 5   | Thống nhất giao diện FE   | `DESIGN_SYSTEM.md`, `page-map.md`, rule `frontend.md`, `design.md`           | `/design-system`, `/page-spec`, `/challenge` | Đã có |
| 6   | Setup và vận hành         | `SETUP.md`, `setup.mjs`, hook pre-commit, CI, gitleaks, PR template, DoD     | `/done-check`           | Đã có          |
| 7   | Chạy thử                  | Dựng một dự án thật bằng kit, sửa kit theo chỗ vướng                         |                         | Chưa làm       |

## Bắt đầu một dự án mới

1. Tạo repo từ template: bật "Template repository" trong Settings của repo kit, rồi bấm **Use this template** hoặc chạy `gh repo create <ten-du-an> --template NamIvsb02/project-template`.
2. Chạy `node scripts/setup.mjs` để kiểm tra công cụ, tạo `.env` và bật hook pre-commit. Chi tiết ở `SETUP.md`.
3. Mở repo mới trong Antigravity hoặc Claude Code, gõ `/kickoff`. Agent sẽ hỏi theo từng nhóm câu hỏi và điền tài liệu giai đoạn 1.
4. Gõ `/challenge` để agent phản biện bộ tài liệu: tìm mâu thuẫn, chỗ thiếu, chỗ mơ hồ và hỏi ngược để chốt từng điểm. Làm lại bước này sau mỗi giai đoạn: từ giai đoạn 2 trở đi, `/challenge` còn truy vết từ quy tắc nghiệp vụ tới endpoint, bảng dữ liệu và trang. Gõ `/challenge all` để rà mọi giai đoạn đã có tài liệu.
5. Đọc lại các file vừa điền, sửa nếu cần, rồi tự đổi `status: draft` thành `status: approved`.
6. Sang giai đoạn tiếp theo.

## Tài liệu giai đoạn 1

| File                                         | Nội dung                                                     |
| -------------------------------------------- | ------------------------------------------------------------ |
| `PRODUCT.md`                                 | Người dùng, mục đích, định vị, phạm vi MVP, ràng buộc        |
| `docs/business/business-rules.md`            | Quy tắc nghiệp vụ theo nhóm, mục "Đã chốt" và "Chưa chốt"    |
| `docs/business/enum.md`                      | Trạng thái, máy trạng thái, loại thông báo                   |
| `docs/architecture/rbac-matrix.md`           | Vai trò, quyền chức năng, ma trận quyền, quy tắc sở hữu      |
| `docs/requirements/user-stories.md`          | User story kèm tiêu chí chấp nhận dạng Gherkin               |

## Tài liệu giai đoạn 2

| File                                         | Nội dung                                                         |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `STACK.md`                                   | Bản chốt công nghệ, thư viện được phép, hệ quả cho giai đoạn sau |
| `docs/techs/decision-checklist.md`           | Các hạng mục cần chọn, phương án và đánh đổi                     |
| `docs/techs/presets/react-express-prisma.md` | Preset dựa trên stack RoadStudy, kèm điểm yếu đã biết            |
| `docs/dev-logs/adr/`                         | ADR cho từng lựa chọn lớn, mẫu ở `adr-template.md`               |

## Tài liệu giai đoạn 3

| File                                                | Nội dung                                                              |
| --------------------------------------------------- | --------------------------------------------------------------------- |
| `docs/architecture/system-architecture.md`          | Tổng quan, phân tầng, module, luồng chính, xác thực, tích hợp ngoài   |
| `docs/api-spec/api-conventions.md`                  | URL, request, response, phân trang, mã trạng thái                     |
| `docs/api-spec/api-spec.md`                         | Nguồn chuẩn cho từng endpoint                                         |
| `docs/database/database-design.md`                  | Quy ước schema, quy trình migration, ERD, từ điển dữ liệu             |
| `docs/architecture/non-functional-requirements.md`  | Mục tiêu hiệu năng, bảo mật, thiết bị, kèm cách đo                    |
| `docs/diagrams/mermaid-templates.md`                | Mẫu cú pháp sơ đồ Mermaid                                             |
| `docs/architecture/deployment.md`                   | Môi trường, biến môi trường, cách deploy                              |
| `docs/ai-integration/ai-integration.md`             | Chỉ khi có tính năng AI: cách gọi, câu dự phòng, kiểm tra kết quả     |

## Hệ thống agent: giai đoạn 4

Nguồn nằm trong `.agents/`, Antigravity đọc trực tiếp. Bản Claude Code trong `.claude/` sinh bằng `node scripts/sync-agents.mjs`. CI chạy `node scripts/sync-agents.mjs --check` để chặn trường hợp hai bản lệch nhau.

| File                                    | Nội dung                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------ |
| `.agents/rules/*.md`                    | `workflow`, `testing`, `backend`, `database`, `security`, `business`, `frontend`, `design` |
| `.agents/agents/*.md`                   | `backend-reviewer`, `frontend-reviewer`, `security-reviewer`, `test-engineer` |
| `.agents/skills/*/SKILL.md`             | Các skill của kit và `playwright-cli`                                    |
| `.agents/hooks.json`                    | Hook `PreToolUse` gọi `guard-command.mjs` trước khi chạy lệnh, đọc ghi file |
| `scripts/agents/command-policy.json`    | Nguồn duy nhất cho danh sách lệnh bị chặn, phải hỏi, được phép           |
| `scripts/agents/sync.config.json`       | Ánh xạ tên tool và model khi chuyển subagent sang Claude Code            |
| `scripts/sync-agents.mjs`               | Sinh `.claude/rules`, `skills`, `agents`, `settings.json`                |

**Sau khi có dự án thật**, điền các mục đánh dấu `_Chưa có._` trong rules: "Tiện ích có sẵn" ở `backend.md`, "Quy tắc quan trọng nhất" ở `business.md`. Rồi chạy lại `sync-agents.mjs`.

**Thiết lập Antigravity trên máy:** Antigravity không có file quyền đặt trong repo. Hook `guard-command.mjs` chặn các lệnh nguy hiểm ở mức workspace. Ngoài ra nên đặt Permission Preset là **Request Review** trong Settings > Projects cho repo này.

## Giao diện: giai đoạn 5

| File                                     | Nội dung                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `DESIGN_SYSTEM.md`                       | Token ở frontmatter với tên cố định, quy tắc màu, chữ, bo góc, chuyển động |
| `docs/ui-ux/page-map.md`                 | Danh sách trang theo vùng, đường dẫn, guard, story, trạng thái spec       |
| `docs/ui-ux/pages/_page-spec-template.md`| Mẫu spec trang                                                            |
| `scripts/design/contrast.mjs`            | Đo tương phản WCAG cho các cặp màu khai báo trong frontmatter             |

Thứ tự: `/design-system` chốt giao diện, liệt kê trang trong `page-map.md`, rồi `/page-spec` cho từng trang.

## Vận hành: giai đoạn 6

| File                                     | Nội dung                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| `SETUP.md`                               | Yêu cầu, cài đặt, biến môi trường, chạy dự án, Docker, agent, lỗi thường gặp |
| `scripts/setup.mjs`                      | Kiểm tra công cụ, tạo `.env` từ mẫu, bật hook trong `.githooks/`             |
| `.githooks/pre-commit`                   | Quét bí mật bằng gitleaks, chặn commit khi `.claude/` lệch `.agents/`        |
| `.gitleaks.toml`                         | Giữ rule mặc định, chỉ bỏ qua `.env.example` và giá trị giả                  |
| `.gitattributes`                         | Giữ ký tự xuống dòng LF trên mọi máy                                         |
| `.github/workflows/ci.yml`               | Quét bí mật, kiểm tra đồng bộ agent, tương phản màu, lint, build và test FE, BE |
| `.github/pull_request_template.md`       | Mẫu PR kèm checklist Definition of Done                                      |
| `docs/standards/definition-of-done.md`   | Tiêu chí hoàn thành, skill `/done-check` rà theo                            |
| `docs/task/backlog.md`, `docs/dev-logs/daily-log-template.md` | Backlog chia từ story, mẫu nhật ký bàn giao |
| `.github/ISSUE_TEMPLATE/`, `deployments.yml` | Mẫu issue; gắn link Production khi đã đặt `PRODUCTION_URL` |
| `.github/workflows/preview.yml`          | Deploy preview FE lên Vercel cho mỗi PR, comment link vào PR, khi đã đặt secret `VERCEL_*` |
| `.env.example`, `docker-compose.yml`     | Biến môi trường theo preset, dịch vụ local PostgreSQL, Redis, Mailpit        |

## Công cụ cần cài trên máy

| Công cụ          | Dùng cho                               | Kiểm tra                   |
| ---------------- | -------------------------------------- | -------------------------- |
| Node.js          | Chạy FE, BE                            | `node -v`                  |
| GitHub CLI `gh`  | Tạo repo từ template, PR               | `gh --version`             |
| graphify         | Đồ thị code cho agent tra cứu          | `graphify --help`          |
| playwright-cli   | Agent mở trình duyệt thật để kiểm tra  | `playwright-cli --version` |
| gitleaks         | Chặn commit lộ bí mật                  | `gitleaks version`         |
