---
name: adr
description: Viết một ADR mới trong docs/dev-logs/adr/ cho một quyết định kỹ thuật, hoặc viết ADR thay thế một ADR đã chốt. Dùng khi người dùng gõ /adr, nói muốn ghi lại một quyết định, muốn đổi một công nghệ hay cách làm đã chốt, hoặc khi một agent cần đổi thứ đã có ADR accepted.
argument-hint: "[quyết định cần ghi, hoặc số ADR muốn thay thế]"
---

# ADR: ghi một quyết định kỹ thuật

## Khi nào cần ADR

Cần khi quyết định khó đổi về sau hoặc ảnh hưởng nhiều module: ngôn ngữ, framework, ORM, cách xác thực, nơi deploy, cách lưu file, đổi phân tầng, đổi quy ước API hay CSDL.

Không cần khi chỉ là chi tiết trong một module, ví dụ đặt tên biến hay chọn cách viết một hàm. Gặp trường hợp này thì nói với người dùng là không cần ADR.

## Các bước

1. **Hiểu quyết định.** Hỏi ngắn những gì còn thiếu: vấn đề là gì, đã cân nhắc những phương án nào, chọn cái nào, vì sao. Tối đa 4 câu một lượt. Không tự điền lý do người dùng chưa nói.
2. **Kiểm tra ADR cũ.** Đọc các file trong `docs/dev-logs/adr/`. Quyết định này đổi một ADR `accepted` thì đây là ADR thay thế: ghi số ADR cũ vào `supersedes`.
3. **Tạo file.** Copy `docs/dev-logs/adr/adr-template.md` thành `NNNN-<ten-ngan>.md`, số tiếp theo số lớn nhất đang có, tên ngắn không dấu nối bằng gạch ngang. Điền đủ các mục, xóa comment hướng dẫn. Để `status: proposed`.
4. **Không sửa ADR cũ.** Chỉ được đổi `status` của ADR cũ thành `superseded` khi người dùng đã duyệt ADR mới.
5. **Liệt kê việc phải làm theo** ở mục Hệ quả: cập nhật `STACK.md`, tài liệu kiến trúc, rule nào trong `.agents/rules/`. Không tự làm các việc này trong lượt viết ADR, trừ khi người dùng yêu cầu.

## Kết thúc

Báo: đường dẫn ADR mới, ADR nào bị thay thế nếu có, danh sách việc phải làm theo. Nhắc người dùng đọc lại và tự đổi sang `status: accepted`.
