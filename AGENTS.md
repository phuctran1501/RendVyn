# AGENTS.md

Quy ước chung cho mọi AI agent làm việc trong repo này. Nền tảng chính là **Antigravity**, Claude Code được hỗ trợ đầy đủ song song. Antigravity đọc file này trực tiếp, Claude Code đọc qua `CLAUDE.md`. Thứ tự dùng bộ khung nằm ở `KIT.md`.

## Cấu trúc agent

| Thành phần | Nguồn, sửa ở đây | Antigravity | Claude Code |
| --- | --- | --- | --- |
| Quy ước chung | `AGENTS.md` | Đọc trực tiếp | `CLAUDE.md` import |
| Rules theo vùng | `.agents/rules/` | Đọc trực tiếp | `.claude/rules/` sinh tự động |
| Skills | `.agents/skills/` | Đọc trực tiếp | `.claude/skills/` sinh tự động |
| Subagents | `.agents/agents/` | Đọc trực tiếp | `.claude/agents/` sinh tự động |
| Chặn lệnh nguy hiểm | `scripts/agents/command-policy.json` | Hook `.agents/hooks.json` | `permissions` trong `.claude/settings.json` sinh tự động |

- Chỉ sửa ở cột "Nguồn", rồi chạy `node scripts/sync-agents.mjs`. **Không sửa tay** `.claude/rules`, `.claude/skills`, `.claude/agents`, `.claude/settings.json`.
- Skill gọi bằng `/<tên-skill>` ở cả hai nền tảng.

### Skills

| Skill            | Dùng khi                                                          |
| ---------------- | ----------------------------------------------------------------- |
| `kickoff`        | Bắt đầu dự án mới: phỏng vấn để chốt sản phẩm, nghiệp vụ, vai trò |
| `challenge`      | Phản biện tài liệu mỗi giai đoạn trước khi duyệt: truy vết, tìm lỗ hổng, hỏi ngược |
| `tech-decision`  | Chọn công nghệ: điền `STACK.md` từ preset hoặc từ đầu, viết ADR   |
| `architecture`   | Soạn nháp kiến trúc, module, ERD, khung API từ tài liệu đã duyệt  |
| `adr`            | Ghi một quyết định kỹ thuật hoặc thay thế ADR đã chốt             |
| `new-module`     | Thêm module: đặc tả API, duyệt, rồi mới code các tầng             |
| `design-system`  | Chốt bản sắc, màu, font, hình khối, chuyển động; kiểm tra tương phản |
| `page-spec`           | Viết spec trang, duyệt, dựng trang, kiểm tra bằng trình duyệt      |
| `done-check`          | Rà thay đổi theo Definition of Done trước khi báo xong hoặc tạo PR |
| `playwright-cli`      | Mở trình duyệt thật để kiểm tra trang, luồng, chụp snapshot        |
| `brainstorming`       | Hỏi Socratic làm rõ yêu cầu & trade-off trước khi lập kế hoạch/code |
| `plan-writing`        | Chia kế hoạch triển khai theo phase vào `temp/plans/`              |
| `api-contract-sync`   | Đồng bộ contract 6 lớp giữa BE (`NestJS`) và FE (`Next.js`)        |
| `git-commit`          | Commit an toàn theo Conventional Commits, không tự push            |
| `auto-merge-resolver` | Merge/rebase/gỡ conflict kèm kiểm tra build và rollback an toàn    |
| `skill-creating`      | Đóng gói quy trình lặp lại thành file `SKILL.md` tái sử dụng       |

`playwright-cli` là skill bên thứ ba: không sửa file của nó, muốn cập nhật thì chạy `playwright-cli install --skills agents` rồi đồng bộ lại.

### Subagents

Chỉ gọi khi người dùng yêu cầu. Khi gọi, nạp cho subagent đúng file rule của vùng đang làm. Agent chính tự kiểm tra lại kết quả.

| Subagent            | Dùng khi                                                     | Sửa file?                  |
| ------------------- | ------------------------------------------------------------ | -------------------------- |
| `backend-reviewer`  | Review thay đổi backend                                      | Không                      |
| `frontend-reviewer` | Review thay đổi frontend, có thể xem trang bằng playwright-cli | Không                    |
| `security-reviewer` | Audit xác thực, quyền, thanh toán, upload, bí mật, prompt AI | Không                      |
| `test-engineer`     | Kiểm chứng hành vi bằng test chạy thật                       | Chỉ thư mục test backend   |

## Ngôn ngữ

- Trả lời, lập kế hoạch, báo cáo, viết tài liệu và comment trong code bằng **tiếng Việt có dấu**. Giữ thuật ngữ kỹ thuật tiếng Anh khi cần chính xác.
- Tên file, biến, hàm, API, lệnh viết đúng như trong code.
- **Ngoại lệ:** commit message viết bằng tiếng Anh theo Conventional Commits.

## Trạng thái tài liệu

Mỗi tài liệu quyết định có frontmatter `status`:

| Giá trị    | Ý nghĩa với agent                                                                           |
| ---------- | ------------------------------------------------------------------------------------------- |
| `draft`    | Đang soạn, **chưa phải yêu cầu**. Không code theo nội dung này; điểm nào cần dùng thì hỏi. |
| `approved` | Người dùng đã duyệt. Đây là yêu cầu chính thức.                                             |

- Chỉ người dùng được chuyển `draft` sang `approved`. Agent không tự đổi.
- Mục "Chưa chốt" trong tài liệu `approved` vẫn là chưa chốt: không tự quyết, hỏi người dùng.
- Code thực tế là bằng chứng về hành vi hiện hành, tài liệu `approved` là yêu cầu. Hai bên lệch nhau thì báo và hỏi, không tự sửa bên nào.

## Đọc trước khi làm

1. Hiểu yêu cầu. Thiếu thông tin quan trọng thì hỏi, không đoán.
2. Hỏi codebase bằng graph trước: nếu `graphify-out/graph.json` tồn tại, chạy `graphify query "<câu hỏi>"` trước lần grep hoặc đọc source đầu tiên.
3. Đọc tài liệu nguồn của phần sắp làm:

| Cần biết                                  | Đọc                                 |
| ----------------------------------------- | ----------------------------------- |
| Sản phẩm, người dùng, phạm vi MVP         | `PRODUCT.md`                        |
| Quy tắc nghiệp vụ đã chốt và chưa chốt    | `docs/business/business-rules.md`   |
| Trạng thái, enum, loại thông báo          | `docs/business/enum.md`             |
| Vai trò và quyền                          | `docs/architecture/rbac-matrix.md`  |
| Yêu cầu theo góc nhìn người dùng          | `docs/requirements/user-stories.md` |
| Công nghệ, thư viện được phép             | `STACK.md`                          |
| Module, phân tầng, luồng chính            | `docs/architecture/system-architecture.md` |
| Endpoint, body, response, lỗi             | `docs/api-spec/api-spec.md`         |
| Quy ước schema, ai được chạy migration    | `docs/database/database-design.md`  |
| Token, quy tắc giao diện                  | `DESIGN_SYSTEM.md`                  |
| Danh sách trang, spec từng trang          | `docs/ui-ux/page-map.md`, `docs/ui-ux/pages/` |
| Lý do của quyết định kỹ thuật             | `docs/dev-logs/adr/`                |

Endpoint chưa có trong `api-spec.md` thì chưa tính là xong. Chỉ dùng công nghệ và thư viện có trong `STACK.md`. Muốn đổi thứ đã có ADR `accepted` thì đề xuất ADR mới, không tự đổi.

4. Xem code xung quanh để bám cách làm hiện có, lập kế hoạch rồi mới sửa. Luôn đọc file trước khi sửa.

## Việc phải xin phép trước

- Cài, gỡ, cập nhật package hoặc đổi framework.
- Sửa schema CSDL, chạy migration hoặc seed. Không bao giờ reset CSDL dùng chung.
- Sửa Docker, CI/CD, cấu hình deploy.
- `git commit`, `git push`, tạo PR, đổi nhánh, rebase, merge. Không force push, không `reset --hard`, không xóa nhánh.
- Gửi dữ liệu ra dịch vụ bên ngoài.
- Tạo file mới ngoài phạm vi được giao, đặc biệt file `.md`.

## Phạm vi và trung thực

- Chỉ làm đúng phần được giao. Thấy lỗi ngoài phạm vi thì ghi nhận và báo, không tự sửa lan.
- Không tắt xác thực, phân quyền, validate để sửa nhanh. Backend mới là nơi chặn quyền thật.
- Không đọc, in hay commit `.env` và bí mật.
- Không tự thêm thư viện: kiểm tra `package.json` trước khi import.
- Không dùng `--no-verify` để bỏ qua git hook.
- Không thêm `Co-authored-by` hay bất kỳ dòng ghi nhận AI nào vào commit message và mô tả Pull Request.
- Không nói đã chạy test hay build khi chưa chạy. Làm xong báo: file đã tạo hoặc sửa, đã kiểm tra gì, việc còn lại.
- Người dùng nói "hướng dẫn tôi làm" thì chỉ giải thích từng bước và đưa lệnh, không tự thực hiện.

## Giao tiếp

- Nói đơn giản, dễ hiểu. Thuật ngữ bắt buộc thì giải thích ngắn lần đầu, giải thích phức tạp kèm ví dụ cụ thể.
- Người dùng chạy Windows với Git Bash: lệnh đưa ra phải chạy được trong Git Bash.

## graphify

- Khi `graphify-out/graph.json` tồn tại: `graphify query "<câu hỏi>"` trước khi grep hoặc đọc source; `graphify path "<A>" "<B>"` cho quan hệ; `graphify explain "<khái niệm>"` cho một khái niệm.
- Chỉ đọc file gốc ở những dòng graph hoặc lần đọc trước đã chỉ ra.
- Sau khi sửa code chạy `graphify update .`.
