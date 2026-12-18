---
trigger: always_on
description: Quy trình làm việc chung cho toàn repo, gồm Git, commit, báo cáo và chuẩn Markdown.
---

# Quy trình làm việc

Bổ sung cho `AGENTS.md`. Áp dụng cho toàn bộ repository.

## Git

- Nhánh: `feature/<mô-tả-ngắn>`, `fix/<mô-tả-ngắn>`, `docs/<mô-tả-ngắn>`, `chore/<mô-tả-ngắn>`, `ui/<mô-tả-ngắn>`, `setup/<mô-tả-ngắn>`. Không làm trực tiếp trên `main`.
- Commit message tiếng Anh theo Conventional Commits: `<type>(<scope>): <mô tả>`, type gồm `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`. Dòng đầu dưới 72 ký tự, thể mệnh lệnh.
- Agent chỉ commit, push, tạo PR khi người dùng yêu cầu. Mặc định chỉ gợi ý commit message.
- Không force push, không `reset --hard`, không xóa nhánh, không sửa lịch sử đã push.
- Không commit `.env`, file bí mật, `node_modules`, thư mục build, `.playwright-cli/`.

## Trước khi sửa

- Đọc file đích và code xung quanh. Bám đúng cách viết đang có.
- Thay đổi chạm tới contract dùng chung FE và BE thì cập nhật `docs/api-spec/api-spec.md` cùng lúc.
- Code thực tế lệch tài liệu `approved` thì báo và hỏi, không tự sửa bên nào.

## Báo cáo khi xong

1. File đã tạo, sửa, xóa.
2. Đã kiểm tra gì và kết quả. Chưa kiểm tra được thì nói rõ lý do.
3. Việc còn lại, điểm cần người dùng quyết.
4. Gợi ý commit message.

## Markdown

- Tiếng Việt có dấu, câu ngắn. Bảng dùng khi so sánh từ 3 thuộc tính trở lên.
- Link nội bộ dùng đường dẫn tương đối.
- Tài liệu quyết định giữ frontmatter `status`, cập nhật `updated` khi sửa.

## Agent và đồng bộ

- Nguồn của rules, skills, subagents là `.agents/`. Thư mục `.claude/rules`, `.claude/skills`, `.claude/agents` và `.claude/settings.json` được sinh tự động.
- Chỉ sửa trong `.agents/` hoặc `scripts/agents/`, rồi chạy `node scripts/sync-agents.mjs`. Không sửa tay file sinh ra trong `.claude/`.
