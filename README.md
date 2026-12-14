# RENDVYN

Nền tảng thương mại điện tử đa nhà bán hàng chuyên về nội thất, tích hợp AI và mô phỏng không gian 3D (**Spatial Commerce**). RENDVYN cho phép khách hàng tái dựng căn phòng 3D mà không cần tải lên video, đặt thử sản phẩm nội thất thực tế đang bán trên nền tảng, kiểm tra tính tương thích vật lý (kích thước, va chạm) và mua sắm trực tiếp từ bản thiết kế hoặc mua hàng trực tuyến thông thường mà không bắt buộc qua AI/3D.

---

## 1. Đặc điểm cốt lõi

- **Tái dựng không gian 3D không dùng video:** Hỗ trợ 3 phương thức tạo phòng gồm **Manual Room Builder** (nhập kích thước thủ công), **Image Upload** (tải nhiều ảnh từ nhiều góc độ) và **Guided Room Scan** (quét qua camera trên trình duyệt có hướng dẫn, tự động lọc khung hình mờ/thiếu sáng/trùng lặp và chỉ gửi những khung hình cần thiết).
- **Spatial Commerce:** Liên kết mô hình 3D với sản phẩm và biến thể thực tế (chỉ đồ cần mua `TO_BUY`; đồ đã sở hữu `OWNED` là khối hình đại diện theo kích thước), tính tổng chi phí, cảnh báo hết hàng/đổi giá, đề xuất sản phẩm thay thế và chuyển thẳng từ bản thiết kế sang giỏ hàng.
- **Thương mại điện tử đa nhà bán hàng:** Quản lý cửa hàng (chờ `ADMIN` duyệt), sản phẩm (kiểm duyệt nội dung chọn lọc), biến thể, tồn kho giữ chỗ (`reservedStock`), giỏ hàng đa cửa hàng, tách đơn theo từng nhà bán hàng, khuyến mãi (`SHOP` và `PLATFORM` phân bổ theo tỷ lệ xuống từng dòng hàng), thanh toán (`COD` theo từng đơn con và `ONLINE_SANDBOX` dùng chung một giao dịch cho lượt checkout), theo dõi/hủy/trả hàng và hoàn tiền từng món, đánh giá sản phẩm, khiếu nại tranh chấp và báo cáo thống kê.
- **Nguyên tắc AI và quyền riêng tư:** AI chỉ hỗ trợ đánh giá chất lượng ảnh, tái dựng không gian, nhận diện cấu trúc và đề xuất sản phẩm thật đang bán; khách hàng phải xác nhận kích thước thực tế trước khi kiểm tra tương thích vật lý; mọi không gian sống và hình ảnh quét phòng luôn riêng tư trong MVP (ảnh chỉ lưu tạm và tự động xóa sau xử lý); hệ thống thương mại điện tử vẫn hoạt động bình thường khi AI không khả dụng.

---

## 2. Vai trò và lộ trình phát triển

### Vai trò hệ thống

Một tài khoản `CUSTOMER` có thể đăng ký mở cửa hàng để trở thành `SELLER` sau khi được `ADMIN` phê duyệt; các vai trò không loại trừ lẫn nhau.

| Mã vai trò | Tên hiển thị | Phạm vi chính |
| ---------- | ------------ | ------------- |
| `GUEST` | Khách vãng lai | Xem, tìm kiếm, so sánh sản phẩm, xem mô hình 3D, đánh giá và trải nghiệm không gian 3D mẫu |
| `CUSTOMER` | Khách hàng | Tạo/quét nhiều không gian sống riêng tư, lưu và so sánh nhiều phương án thiết kế, dùng AI hỗ trợ, đặt thử nội thất, mua sắm, theo dõi/trả hàng hoàn tiền và đánh giá |
| `SELLER` | Nhà bán hàng | Đăng ký mở cửa hàng, quản lý sản phẩm/biến thể/mô hình 3D/tồn kho, tạo mã giảm giá cửa hàng, xử lý đơn hàng/giao hàng/trả hàng và xem báo cáo |
| `ADMIN` | Quản trị viên | Quản lý tài khoản, duyệt cửa hàng, kiểm duyệt sản phẩm/mô hình 3D/đánh giá, quản lý danh mục/thương hiệu, khuyến mãi nền tảng, giải quyết tranh chấp và thống kê |

### Lộ trình 3 giai đoạn

1. **Giai đoạn 1 – Nền tảng thương mại điện tử:** Người dùng, phân quyền, cửa hàng, sản phẩm, tồn kho, giỏ hàng, đặt hàng, thanh toán và quản lý đơn hàng.
2. **Giai đoạn 2 – Spatial Commerce và AI:** Tạo căn phòng 3D, bố trí sản phẩm, kiểm tra tương thích vật lý, AI đề xuất thiết kế và chuyển bản thiết kế sang giỏ hàng.
3. **Giai đoạn 3 – Tái dựng không gian nâng cao:** Nhận diện và tái dựng không gian từ hình ảnh (`Image Upload`) và quét camera có hướng dẫn (`Guided Room Scan`, không tải lên hoặc lưu trữ video), mở rộng tính năng AI và tối ưu trải nghiệm.

---

## 3. Cấu trúc kho lưu trữ

```text
├── .agents/                 # Nguồn cấu hình agent (rules, skills, subagents, hooks) cho Antigravity
├── .claude/                 # Sinh tự động từ .agents/ cho Claude Code, không sửa tay
├── .github/                 # Issue templates, PR template và GitHub Actions (CI, preview, deployments)
├── .githooks/               # Hook pre-commit: quét bí mật gitleaks và kiểm tra đồng bộ agent
├── docs/                    # Tài liệu dự án theo từng giai đoạn (nghiệp vụ, kiến trúc, DB, API, UI/UX)
├── scripts/                 # setup.mjs, sync-agents.mjs, contrast.mjs và policy lệnh
├── docker-compose.yml       # Dịch vụ cục bộ (PostgreSQL, Redis, Mailpit)
├── .env.example             # Mẫu biến môi trường
├── PRODUCT.md               # Sản phẩm, người dùng, phạm vi MVP, ràng buộc và tiêu chí nghiệm thu
├── STACK.md                 # Bản chốt công nghệ (điền ở giai đoạn 2)
├── DESIGN_SYSTEM.md         # Token và quy tắc giao diện (điền ở giai đoạn 5)
├── KIT.md                   # Hướng dẫn thứ tự sử dụng bộ khung
├── SETUP.md                 # Hướng dẫn cài đặt môi trường và vận hành
├── AGENTS.md                # Quy ước chung cho AI agent
└── CLAUDE.md                # File cấu hình Claude Code (import AGENTS.md)
```

---

## 4. Tài liệu chính

| Tài liệu | Nội dung |
| -------- | -------- |
| [PRODUCT.md](PRODUCT.md) | Định vị sản phẩm, vai trò, phạm vi MVP, lộ trình và tiêu chí nghiệm thu |
| [docs/architecture/rbac-matrix.md](docs/architecture/rbac-matrix.md) | Phân quyền chi tiết theo 4 vai trò và quy tắc sở hữu dữ liệu |
| [docs/business/enum.md](docs/business/enum.md) | Danh sách enum, vòng đời trạng thái và các loại thông báo |
| [docs/business/business-rules.md](docs/business/business-rules.md) | Quy tắc nghiệp vụ (`BR-*`) và sơ đồ trạng thái không gian 3D, đơn hàng |
| [docs/requirements/user-stories.md](docs/requirements/user-stories.md) | User stories kèm kịch bản Gherkin kiểm thử (`US-01` đến `US-21`) |
| [KIT.md](KIT.md) | Quy trình từng giai đoạn từ chốt nghiệp vụ đến vận hành |
| [SETUP.md](SETUP.md) | Yêu cầu công cụ, cài đặt môi trường, Docker và xử lý lỗi thường gặp |
| [AGENTS.md](AGENTS.md) | Quy ước làm việc cho Antigravity và Claude Code |

---

## 5. Khởi tạo môi trường và quy trình làm việc

### Cài đặt trên máy

1. Chuẩn bị file `.env` và bật git hook `.githooks/` (chi tiết xem [SETUP.md](SETUP.md)):

```bash
node scripts/setup.mjs
```

2. Trong Antigravity, mở **Settings > Projects** và đặt **Permission Preset** là **Request Review** cho repo này.

### Quy trình phát triển với AI agent

Làm tuần tự theo các giai đoạn trong [KIT.md](KIT.md); chỉ chuyển sang code sau khi tài liệu liên quan được người dùng tự đổi từ `status: draft` sang `status: approved`:

1. `/kickoff` — Chốt sản phẩm, nghiệp vụ, RBAC, enum và user stories.
2. `/tech-decision` — Chọn công nghệ, điền [STACK.md](STACK.md) và viết ADR.
3. `/architecture` — Thiết kế kiến trúc, sơ đồ CSDL và khung API.
4. `/design-system` & `/page-spec` — Chốt hệ thống thiết kế và spec từng trang.
5. `/new-module` & `/done-check` — Dựng module, kiểm thử và rà theo Definition of Done.

Khi sửa cấu hình trong `.agents/` hoặc `scripts/agents/`, chạy `node scripts/sync-agents.mjs` để đồng bộ sang `.claude/`.
