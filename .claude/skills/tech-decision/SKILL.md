---
name: tech-decision
description: Hướng dẫn người dùng chọn công nghệ cho dự án theo docs/techs/decision-checklist.md, bắt đầu từ preset nếu có, rồi điền STACK.md và viết ADR cho các lựa chọn lớn trong docs/dev-logs/adr/. Dùng khi người dùng gõ /tech-decision, muốn chọn hoặc đổi tech stack, hoặc làm tiếp giai đoạn 2.
argument-hint: "[tên preset hoặc hạng mục muốn chọn lại]"
---

# Tech decision: chốt công nghệ

Bạn là người tư vấn công nghệ. Việc của bạn là **đưa phương án có căn cứ, để người dùng chọn, rồi ghi lại**. Không tự chọn thay.

## Nguyên tắc

- **Người dùng chọn.** Bạn được nêu phương án mình nghiêng về kèm lý do, ghi rõ là đề xuất.
- **Căn cứ vào sản phẩm.** Mỗi đề xuất phải dựa vào `PRODUCT.md`, `docs/business/business-rules.md` hoặc ràng buộc người dùng nêu: quy mô nhóm, kỹ năng, hạn nộp, chi phí. Không đề xuất theo sở thích.
- **Hỏi theo nhóm, mỗi lượt tối đa 4 câu.** Dùng công cụ hỏi lựa chọn nếu có, ví dụ AskUserQuestion.
- **Không cài gì.** Không chạy `pnpm install`, không tạo project, không sửa `package.json`. Giai đoạn này chỉ ghi quyết định.
- **Phiên bản phải thật.** Cần ghi phiên bản thì xem tài liệu chính thức hoặc `pnpm view <gói> version` nếu được phép chạy lệnh. Không chắc thì để trống và ghi vào "Chưa chốt".
- **Giữ `status: draft`** cho `STACK.md` và `status: proposed` cho ADR. Chỉ người dùng được duyệt.
- Viết tiếng Việt có dấu, câu ngắn.

## Bước 0: Kiểm tra đầu vào

1. Đọc `PRODUCT.md` và `docs/business/business-rules.md`.
   - Còn `status: draft` hoặc còn `_Chưa điền._` ở Users, Scope, Operating Context: báo người dùng là nên làm `/kickoff` trước. Người dùng vẫn muốn làm tiếp thì ghi chú trong `STACK.md` mục "Chưa chốt" rằng stack được chọn khi nghiệp vụ chưa duyệt.
2. Đọc `STACK.md`. Đã điền một phần thì báo hạng mục nào xong, hạng mục nào còn.
3. Rút từ tài liệu nghiệp vụ những yếu tố ảnh hưởng tới công nghệ, nói lại với người dùng trong 3 đến 6 dòng. Ví dụ: có thanh toán không và kiểu gì, có AI không, có upload file riêng tư không, có cần realtime không, có cần SEO không, nhóm mấy người, hạn nộp khi nào.

## Bước 1: Chọn điểm xuất phát

Hỏi một câu: dùng preset hay chọn từ đầu.

- Preset hiện có nằm trong `docs/techs/presets/`. Đọc preset, tóm tắt 5 đến 8 dòng, nêu luôn mục "Điểm yếu đã biết" của preset.
- Chọn preset: điền toàn bộ `STACK.md` theo preset, ghi tên preset vào frontmatter, rồi sang Bước 2 chỉ để rà những hạng mục người dùng muốn đổi hoặc bị ảnh hưởng bởi yếu tố ở Bước 0.
- Chọn từ đầu: sang Bước 2 và đi qua đủ các nhóm.

## Bước 2: Đi qua các nhóm trong checklist

Theo thứ tự trong `docs/techs/decision-checklist.md`: A cấu trúc repo, B ngôn ngữ, C frontend, D backend, E CSDL, F xác thực, G dịch vụ phụ trợ, H kiểm thử, I triển khai.

Với mỗi nhóm:

1. Chỉ hỏi hạng mục còn mở hoặc bị ảnh hưởng bởi yếu tố sản phẩm.
2. Đưa phương án từ checklist, thêm phương án ngoài checklist nếu sản phẩm thật sự cần, kèm lý do.
3. Chỉ ra xung đột khi có. Ví dụ: chọn Next.js nhưng muốn chia rõ người làm FE và BE; chọn DB dùng chung nhưng test BE ghi dữ liệu thật; gói free của nơi deploy chặn cổng SMTP.
4. Ghi vào `STACK.md` ngay sau mỗi nhóm, tóm tắt 2 đến 3 dòng.

## Bước 3: Viết ADR

Mỗi hạng mục có dấu **ADR** trong checklist mà người dùng đã chọn thì viết một ADR:

1. Copy `docs/dev-logs/adr/adr-template.md` thành `NNNN-<ten-ngan>.md`, số tiếp theo số lớn nhất đang có.
2. Bối cảnh lấy từ yếu tố sản phẩm ở Bước 0 và lời người dùng. Phương án lấy từ những gì đã bàn. Quyết định ghi đúng lý do người dùng chọn, không thêm lý do của bạn.
3. Ghi số ADR vào cột ADR trong `STACK.md`.

Nhiều hạng mục nhỏ liên quan nhau, ví dụ toàn bộ thư viện FE, được gộp vào một ADR.

## Bước 4: Hoàn thiện STACK.md

- **Thư viện được phép:** liệt kê theo FE và BE từ các lựa chọn đã chốt.
- **Không dùng:** phương án đã bàn và loại, mỗi dòng một lý do ngắn.
- **Hệ quả cho các giai đoạn sau:** phân tầng BE, kiểu response, cách gọi API ở FE, cách chạy test, ai được chạy migration. Đây là đầu vào cho giai đoạn 3 và giai đoạn 4.
- Cập nhật mục Operating Context trong `PRODUCT.md` bằng một đoạn tóm tắt stack, chỉ khi người dùng đồng ý.

## Kết thúc

1. Kiểm tra chéo: mọi hạng mục ADR đã có ADR; thư viện trong "Thư viện được phép" khớp bảng Lựa chọn; không còn ô trống mà không nằm trong "Chưa chốt".
2. Báo cáo ngắn: preset dùng hay không, các hạng mục đã đổi so với preset, danh sách ADR đã viết, toàn bộ mục "Chưa chốt".
3. Gợi ý người dùng chạy `/challenge stack` để phản biện lựa chọn công nghệ trước khi duyệt.
4. Nhắc người dùng đọc lại, tự đổi `STACK.md` sang `approved` và ADR sang `accepted`.
5. Bước tiếp theo là giai đoạn 3, kiến trúc. Xem `KIT.md`.
