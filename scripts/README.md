# Scripts

Mọi script viết bằng Node.js, không cần cài package, chạy được trên Windows, macOS, Linux.

| Script | Dùng khi | Lệnh |
| --- | --- | --- |
| `setup.mjs` | Mới clone repo hoặc mới thêm thư mục `FE_*`, `BE_*` | `node scripts/setup.mjs`, thêm `--dry-run` để xem trước |
| `sync-agents.mjs` | Sau khi sửa `.agents/` hoặc `scripts/agents/` | `node scripts/sync-agents.mjs`, thêm `--check` để chỉ kiểm tra |
| `design/contrast.mjs` | Sau khi đổi màu trong `DESIGN_SYSTEM.md` | `node scripts/design/contrast.mjs`, hoặc truyền hai mã màu để đo nhanh |
| `agents/guard-command.mjs` | Antigravity tự gọi qua `.agents/hooks.json` trước mỗi lệnh | Không chạy tay |

| File cấu hình | Nội dung |
| --- | --- |
| `agents/command-policy.json` | Danh sách lệnh bị chặn, phải hỏi, được phép cho cả Antigravity và Claude Code |
| `agents/sync.config.json` | Ánh xạ tên tool và model khi chuyển subagent sang Claude Code |
| `agents/claude-settings.base.json` | Phần hooks của `.claude/settings.json` |

## Quy ước khi thêm script

- Viết bằng Node.js dạng `.mjs`, không phụ thuộc package ngoài.
- Có mô tả cách dùng ở đầu file. Script ghi file thì có `--dry-run` hoặc `--check`.
- Không cài package, không chạy migration, không commit. Việc cần xin phép thì in lệnh để người dùng tự chạy.
- Không viết cứng bí mật. Lỗi thì in thông báo tiếng Việt và thoát mã khác 0.
