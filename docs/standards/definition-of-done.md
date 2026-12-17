---
status: approved
updated: 2026-12-17
---

# Definition of Done

Một task hoặc PR chỉ tính là **xong** khi đạt mọi mục áp dụng được dưới đây. Mục không áp dụng thì ghi rõ lý do trong PR. Skill `/done-check` rà theo danh sách này.

## 1. Code

- [ ] Làm đúng phạm vi được giao, không sửa lan sang vùng khác.
- [ ] Theo rules của vùng sửa trong `.agents/rules/` và phân tầng ở `docs/architecture/system-architecture.md`.
- [ ] Chỉ dùng thư viện có trong `STACK.md`.
- [ ] Không có bí mật, URL viết cứng, `console.log`, code chết, comment thừa.
- [ ] Lint và build qua ở mọi thư mục bị sửa.

## 2. Nghiệp vụ và bảo mật

- [ ] Đúng các quy tắc `BR-...` liên quan trong `docs/business/business-rules.md`. Không tự quyết điểm "Chưa chốt".
- [ ] Route mới có xác thực, kiểm tra quyền chức năng và quyền sở hữu ở BE.
- [ ] Không trả dữ liệu nhạy cảm. Ghi nhiều bảng có transaction.

## 3. Kiểm thử

- [ ] Test liên quan đã chạy và qua.
- [ ] Endpoint mới có test: thành công, `401`, `403`, `400`, `409` nếu có.
- [ ] Kịch bản Gherkin của story liên quan đã được kiểm, bằng test hoặc bằng `playwright-cli`.
- [ ] Test không để lại dữ liệu rác trên DB dùng chung.

## 4. Giao diện

- [ ] Theo spec trang đã duyệt trong `docs/ui-ux/pages/`.
- [ ] Chỉ dùng token, icon, preset chuyển động trong `DESIGN_SYSTEM.md`.
- [ ] Đủ trạng thái đang tải, rỗng, lỗi; nút gọi API có `disabled` và loading.
- [ ] Không tràn ngang ở 320px; đã xem ở 375, 768, 1280px; console không lỗi.

## 5. Tài liệu

- [ ] `docs/api-spec/api-spec.md` khớp code.
- [ ] `docs/business/enum.md` có đủ trạng thái mới.
- [ ] `docs/database/database-design.md` cập nhật nếu schema đổi.
- [ ] `docs/ui-ux/page-map.md` và mục Component của `DESIGN_SYSTEM.md` cập nhật nếu có trang hoặc component dùng chung mới.
- [ ] Quyết định kỹ thuật lớn có ADR trong `docs/dev-logs/adr/`.
- [ ] Sửa `.agents/` hoặc `scripts/agents/` thì đã chạy `node scripts/sync-agents.mjs`.

## 6. Bàn giao

- [ ] Commit message tiếng Anh theo Conventional Commits.
- [ ] PR điền đủ template, ghi lệnh kiểm tra đã chạy và kết quả.
- [ ] CI xanh.

## Riêng dự án

- **Quy trình nhóm 3 thành viên Fullstack:** không push trực tiếp lên `main`; mỗi Pull Request cần tối thiểu **1 thành viên khác duyệt** trước khi merge.
- **Đồng bộ API contract:** mọi thay đổi endpoint hoặc payload phải cập nhật [api-spec.md](../api-spec/api-spec.md) trong cùng PR trước khi FE nối.
- **An toàn migration:** mỗi thành viên chạy Docker PostgreSQL riêng trên máy local; chỉ **1 người giữ vai trò DB Lead** chạy `prisma migrate deploy` trên DB chung/production sau khi PR schema đã được duyệt.
- **Quản lý task/issue:** không chia Milestone, chia theo từng task issue đặt tên theo mẫu `[Loại task] Tên task` với bộ tiền tố `[SETUP]`, `[DB]`, `[FEATURE]`, `[UI]`, `[TEST]`, `[FIX]`, `[DOCS]` tại [backlog.md](../task/backlog.md).
