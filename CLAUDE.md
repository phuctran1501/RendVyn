# CLAUDE.md

@AGENTS.md

## Riêng cho Claude Code

Quy ước chung ở `AGENTS.md` phía trên áp dụng đầy đủ. Nguồn của rules, skills, subagents nằm trong `.agents/`; bản Claude Code trong `.claude/` được sinh bằng `node scripts/sync-agents.mjs`, không sửa tay.

- **Rules** trong `.claude/rules/` tự nạp theo `paths` khi làm việc với file khớp. Subagent không chắc nhận được rule tự nạp: khi gọi subagent, nạp cho nó đúng file rule của vùng đang làm.
- **Subagents** trong `.claude/agents/` chạy model Sonnet, chỉ gọi khi người dùng yêu cầu. Agent chính tự xem diff và tự chạy lệnh kiểm tra, không coi báo cáo của subagent là bằng chứng đã xong.
- **Quyền** trong `.claude/settings.json` sinh từ `scripts/agents/command-policy.json`: lệnh nguy hiểm bị chặn, cài package, migration, commit, push phải hỏi. Thiết lập riêng trên máy đặt trong `.claude/settings.local.json`, không commit.
- **Hooks graphify** trong `.claude/settings.json` nhắc dùng graph trước khi grep hoặc đọc file. Máy chưa cài graphify thì hook tự bỏ qua.
- Thứ tự ưu tiên khi mâu thuẫn: yêu cầu người dùng > `AGENTS.md`, `CLAUDE.md` và rules > tài liệu `approved` > skill.
