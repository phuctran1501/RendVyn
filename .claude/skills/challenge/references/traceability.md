# Truy vết xuyên giai đoạn

Mỗi skill soạn tài liệu chỉ kiểm tra trong giai đoạn của nó. Phần này kiểm tra **chuỗi nối giữa các giai đoạn**: một quy tắc nghiệp vụ có thật sự được thực hiện ở API, CSDL và giao diện không. Chỉ kiểm tra những mắt xích thuộc giai đoạn đã có nội dung.

## Chuỗi chính

```
BR → story (kịch bản) → endpoint hoặc job → model và trường → trang → tiêu chí nghiệm thu
```

| Mắt xích | Kiểm tra |
| --- | --- |
| BR → story | Mỗi BR có story tham chiếu. Story tham chiếu BR có thật |
| Story → endpoint | Mỗi kịch bản có hành động của người dùng có endpoint thực hiện. Kịch bản tự động có job thực hiện |
| BR → endpoint | Mỗi endpoint ghi mã BR trong mục "Quy tắc", mã đó tồn tại. Endpoint không truy về BR hoặc story nào là **tính năng thừa** |
| Endpoint → model | Mỗi trường trong body và response có trường tương ứng trong từ điển dữ liệu, cùng kiểu |
| Story → trang | Mỗi story có tương tác người dùng có trang trong `page-map.md` |
| Trang → endpoint | Mỗi hành động trên trang gọi endpoint có trong `api-spec.md` |
| Kịch bản → test | Mỗi kịch bản Gherkin có thể viết thành test với endpoint và dữ liệu đã thiết kế. Kịch bản cần dữ liệu hoặc trạng thái mà schema không biểu diễn được thì đánh dấu |

## Chuỗi phụ

| Chuỗi | Kiểm tra |
| --- | --- |
| Enum | `enum.md` → kiểu trong schema → giá trị trong API → nhãn trên giao diện. Cùng tập giá trị, cùng tên |
| Bước chuyển trạng thái | Mỗi mũi tên trong sơ đồ trạng thái → một endpoint hoặc job thực hiện → điều kiện chặn `409` cho bước không hợp lệ → nút chỉ hiện khi bước đó hợp lệ |
| Quyền | Ô trong `rbac-matrix.md` → quyền của endpoint, có kiểm tra sở hữu nếu cần → Guard của trang |
| Thông báo | Loại thông báo trong `enum.md` → nơi tạo ra (endpoint hoặc job) → model lưu thông báo → nơi hiển thị |
| Thời hạn | Mỗi "N ngày", "hết hạn" trong BR → giá trị đã chốt hoặc nằm trong "Chưa chốt" → job → cấu hình hoặc biến môi trường |
| Ràng buộc sản phẩm | Mỗi dòng "Ràng buộc sản phẩm" trong `PRODUCT.md` → cơ chế thực thi cụ thể ở API, CSDL hoặc kiến trúc. Ràng buộc chỉ có trên giấy thì đánh dấu |
| Công nghệ | Mỗi công nghệ nhắc trong kiến trúc, deployment, spec trang → có trong `STACK.md` |

## Cách báo cáo

Chỉ liệt kê chuỗi bị đứt. Mỗi dòng một chuỗi, ô thiếu ghi `—`, ô có vấn đề ghi ngắn vấn đề:

| BR | Story | Endpoint hoặc job | Model, trường | Trang | Vấn đề |
| --- | --- | --- | --- | --- | --- |

Chuỗi đứt ở mắt xích đầu tiên thuộc giai đoạn chưa có nội dung thì không tính là lỗi, chỉ ghi chú "chưa tới giai đoạn".
