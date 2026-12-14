# Project Template

Bộ template chuẩn mực dành cho Tech Lead, Kỹ sư phần mềm và AI Agent Harness. Thiết kế để tối ưu hóa toàn bộ vòng đời phát triển phần mềm (SDLC): **Phân tích -> Thiết kế -> Lập trình -> Kiểm thử -> Triển khai -> Bảo trì**, dùng chính cho **Antigravity**, đồng thời hỗ trợ đầy đủ **Claude Code** từ cùng một nguồn cấu hình.

---

## 1. Triết Lý Thiết Kế & Quy Chuẩn Cốt Lõi

1. **AI-Native Harness**: Có sẵn cấu trúc chỉ dẫn và ngữ cảnh để AI Agents tự động đọc hiểu và thực thi nhiệm vụ mà không bị ảo giác (hallucination).
2. **Không Quyết Định Thay Người Dùng**: Mọi thông số kiến trúc, ngôn ngữ, công nghệ, thiết kế màu sắc UI đều ở dạng template khảo sát. Người dùng điền thông tin hoặc phê duyệt trước khi AI sinh mã nguồn.
3. **Không Tự Ý Commit Hay Push Lên GitHub**: AI Agent tuyệt đối không tự ý commit hoặc push code. Agent chỉ cung cấp gợi ý câu lệnh Git, template commit và tên commit chuẩn (Conventional Commits) để người dùng tự kiểm tra và thực thi. Quy ước ở `.agents/rules/workflow.md`.
4. **Quy Chuẩn Chú Thích Mã Nguồn (Code Comments)**: Toàn bộ chú thích trong file code viết bằng tiếng Việt có dấu, không dùng icon/emoji.
5. **Tiết Kiệm Token & Tối Ưu Tự Động Hóa**: Cấu trúc module hóa rõ ràng, tra cứu code qua graphify và tài liệu markdown tinh gọn. Thứ tự dùng kit xem [KIT.md](KIT.md).

---

## 2. Cấu Trúc Kho Lưu Trữ

```text
├── .agents/                 # Nguồn cấu hình agent, Antigravity đọc trực tiếp
│   ├── rules/               # Rules theo vùng code, frontmatter trigger và globs
│   ├── skills/              # Skills của kit và playwright-cli
│   ├── agents/              # Subagents: backend, frontend, security reviewer và test-engineer
│   └── hooks.json           # Hook chặn lệnh nguy hiểm
├── .claude/                 # Sinh tự động từ .agents/ cho Claude Code, không sửa tay
├── .github/                 # GitHub workflows & templates
│   ├── ISSUE_TEMPLATE/      # Mẫu issue: tính năng, lỗi, việc kỹ thuật, đề xuất ADR
│   ├── workflows/           # CI, preview FE cho mỗi PR, gắn link Production vào mục Deployments
│   └── pull_request_template.md
├── docs/                    # Tài liệu kỹ thuật dự án theo từng giai đoạn
│   ├── business/            # Quy tắc nghiệp vụ, enum và trạng thái
│   ├── requirements/        # User Stories & Acceptance Criteria
│   ├── techs/               # Checklist chọn công nghệ & preset
│   ├── architecture/        # Kiến trúc tổng thể, RBAC, yêu cầu phi chức năng, triển khai
│   ├── diagrams/            # Mẫu cú pháp Mermaid: tổng quan, luồng, trạng thái, ERD
│   ├── database/            # Quy ước schema, migration, ERD, từ điển dữ liệu
│   ├── api-spec/            # Quy ước API, api-spec.md là nguồn chuẩn, mẫu OpenAPI tùy chọn
│   ├── ui-ux/               # Bản đồ trang và spec từng trang
│   ├── task/                # Backlog chia từ user story
│   ├── standards/           # Definition of Done; quy chuẩn code nằm trong .agents/rules/
│   ├── ai-integration/      # Tính năng AI, cách gọi, câu dự phòng, kiểm tra kết quả
│   └── dev-logs/            # Nhật ký phát triển và ADR
├── .githooks/               # Hook pre-commit: quét bí mật, kiểm tra đồng bộ agent
├── scripts/                 # setup.mjs, sync-agents.mjs, design/contrast.mjs, agents/ chứa chính sách lệnh
├── .editorconfig            # Quy chuẩn định dạng mã nguồn nhất quán cho mọi IDE
├── .env.example             # Mẫu biến môi trường
├── .gitleaks.toml           # Cấu hình quét bảo mật Gitleaks loại trừ file mẫu
├── .gitignore               # Universal gitignore đa ngôn ngữ
├── docker-compose.yml       # Khởi chạy hạ tầng dịch vụ cục bộ (PostgreSQL, Redis, Mailpit)
├── KIT.md                   # Hướng dẫn thứ tự dùng bộ khung
├── SETUP.md                 # Cài đặt môi trường và vận hành
├── PRODUCT.md               # Sản phẩm, người dùng, phạm vi MVP
├── STACK.md                 # Bản chốt công nghệ và thư viện được phép
├── DESIGN_SYSTEM.md         # Token và quy tắc giao diện
├── CLAUDE.md                # Phần riêng của Claude Code, import AGENTS.md
├── AGENTS.md                # Quy ước vận hành trung tâm cho AI Agent
├── LICENSE                  # Giấy phép MIT
└── README.md                # Cẩm nang tổng quan của template
```

---

## 3. Hướng Dẫn Khởi Tạo Dự Án Mới (Quickstart)

1. **Tạo repo từ template:** bật "Template repository" trong Settings của repo kit, rồi chạy
   `gh repo create <ten-du-an> --private --template NamIvsb02/project-template --clone`.
2. **Chuẩn bị máy:** `node scripts/setup.mjs`. Chi tiết ở [SETUP.md](SETUP.md).
3. **Làm theo các giai đoạn trong [KIT.md](KIT.md)** bằng skill trong Antigravity hoặc Claude Code:
   `/kickoff` → `/tech-decision` → `/architecture` → `/design-system` → `/new-module`, `/page-spec` → `/done-check`.
4. Đọc lại tài liệu agent soạn, tự đổi `status: draft` thành `approved` khi đã ổn.
