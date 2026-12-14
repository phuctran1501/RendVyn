---
status: accepted
date: 2026-11-15
deciders: Người dùng
supersedes:
---

# ADR-0001: Ghi mọi quyết định kỹ thuật lớn bằng ADR

## Bối cảnh

Dự án có cả người và AI agent cùng làm. Quyết định kỹ thuật như chọn ngôn ngữ, ORM, cách xác thực nếu chỉ nằm trong chat hoặc commit message thì dễ bị quên lý do. Agent mới vào không biết điều gì đã được cố ý chọn nên có thể "sửa cho tốt hơn" một thứ không được đổi.

## Các phương án

1. **Không ghi lại**
   - Ưu: không tốn thời gian.
   - Nhược: mất lý do quyết định, agent dễ làm trái.
2. **Ghi tất cả vào một file chung**
   - Ưu: một chỗ để đọc.
   - Nhược: file dài dần, khó biết quyết định nào đã bị thay thế.
3. **Mỗi quyết định một file ADR đánh số**
   - Ưu: ngắn, có trạng thái, có liên kết thay thế.
   - Nhược: thêm vài phút viết mỗi lần quyết định.

## Quyết định

Chọn phương án 3. Mỗi quyết định lớn là một file `NNNN-<ten-ngan>.md` trong `docs/dev-logs/adr/`, theo mẫu `adr-template.md`. Skill `/tech-decision` tự viết ADR cho các lựa chọn công nghệ lớn.

## Hệ quả

- **Được:** lịch sử quyết định minh bạch; agent đọc ADR để biết điều gì không được tự đổi; trả lời được câu hỏi "vì sao" khi bảo vệ hoặc review.
- **Mất hoặc rủi ro:** thêm một bước viết tài liệu mỗi khi quyết định.
- **Việc phải làm theo:** ghi số ADR vào cột ADR của `STACK.md`.
