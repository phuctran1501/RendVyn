# RENDVYN · Trang chủ · Đặc tả hiệu ứng

Tài liệu này mô tả từng đoạn trang chủ: dùng ảnh nào, chạy hiệu ứng gì, khi nào chạy, người dùng bấm được gì.
Ảnh nằm trong `FE_RendVyn/src/assets/image/` (cùng cấu trúc thư mục `phong/`, `lop/`, `bong/`, `san-pham/`). Vị trí từng lớp đồ đã chép vào `FE_RendVyn/src/constants/`.

## 0. Quy tắc chung

**Cách dựng phòng: 2.5D, không cần mô hình 3D.**
Ảnh nền `phong/phong-trong.jpg` (2048×1024, tỉ lệ 2:1). Từng món đồ là một ảnh PNG trong suốt, đặt chồng lên nền theo % trong `vi-tri-lop.json`.
Khung phòng giữ tỉ lệ 2:1 và phủ kín màn hình (như `object-fit: cover`). Mọi lớp đặt theo % của khung này nên luôn khớp nhau.

**Tiến độ cuộn `p`.**
Đoạn mở đầu là một khối cao khoảng 760vh, bên trong có một khung `position: sticky` cao 100vh.
Đổi vị trí cuộn thành `p` từ 0 đến 5, rồi làm mượt: mỗi khung hình `p_hiện_tại += (p_đích − p_hiện_tại) × 0.11`.
Mọi hiệu ứng trong đoạn mở đầu tính theo `p`, nên khi cuộn ngược thì hiệu ứng chạy ngược theo.
Có thể dùng GSAP ScrollTrigger (`scrub`) thay cho tự tính. Three.js là tuỳ chọn, không bắt buộc.

**Hàm phụ dùng trong tài liệu:**
`seg(p, a, b)` = tiến độ từ 0 đến 1 khi `p` đi từ a đến b, ngoài khoảng đó thì giữ 0 hoặc 1.

**Easing:**

| Tên    | Giá trị                      | Dùng cho                 |
| ------ | ---------------------------- | ------------------------ |
| mượt   | `cubic-bezier(.22,.8,.24,1)` | hầu hết                  |
| nảy    | ease-out-back, overshoot 1.3 | đồ rơi, nhãn giá bật lên |
| vào-ra | ease-in-out cubic            | camera                   |

**Thành phần cố định trong đoạn mở đầu:**

- **Thước cảnh** dọc bên trái: rộng 44px, cao 300px, có vạch 1–5. Thanh màu chính chạy dài theo `p`. Bấm số nào thì cuộn mượt tới cảnh đó. Trên mobile, thước thành một thanh ngang mảnh ở trên.
- **Nút "Bỏ qua"** góc phải dưới: cuộn thẳng xuống khu sản phẩm. Ẩn đi khi `p > 4.7`.
- **Bụi nắng**: khoảng 70 chấm trắng 0.4–2px, trôi chậm và nhấp nháy, chỉ có ở cảnh 1–3. Tắt trên mobile.

**Mouse parallax** (mới, áp dụng cho cảnh 1–3 và 5; tắt ở cảnh 4):

- `mx = (chuộtX / rộng − 0.5)`, `my = (chuộtY / cao − 0.5)`. Làm mượt bằng lerp 0.06 mỗi khung hình.
- Mỗi lớp dịch đi `−mx × 48px × độ_sâu` theo chiều ngang và `−my × 20px × độ_sâu` theo chiều dọc. `độ_sâu` lấy từ `vi-tri-lop.json`: tường nền 0.25, đồ ở xa khoảng 0.5, bàn trà ở gần 1.0.
- Lớp nào gần thì trôi nhiều hơn, nên nhìn có chiều sâu.
- Chữ tiêu đề và bảng nổi trôi ngược lại, khoảng 0.3 lần. Bụi nắng trôi 1.5 lần.
- Phóng cả khung phòng lên 1.05 để khi trôi không lộ mép ảnh.
- Chỉ chạy với chuột (`pointerType === 'mouse'`). Tắt trên cảm ứng và khi người dùng bật giảm chuyển động.

**Giảm chuyển động** (`prefers-reduced-motion`): bỏ hết chuyển động. Đoạn mở đầu thu lại còn 100vh, hiện ngay cảnh cuối. Bấm thước cảnh để đổi cảnh, không có hiệu ứng chuyển.

**Mobile (≤ 900px):**

- Phòng chiếm 56% chiều cao phía trên, chữ và bảng nằm phía dưới trên nền đặc.
- Bỏ bụi nắng và parallax.
- Đoạn mở đầu cao khoảng 560vh.

---

## Cảnh 1 · Phòng trống, nắng vào (`p` 0 → 1)

**Ảnh:** `phong/phong-trong.jpg`, chồng thêm `phong/phong-trong-toi.jpg` (bản tối).

**Chạy tự động khi tải trang (không theo cuộn):**

1. **Nắng quét** (3 giây, bắt đầu sau 0.25 giây): lớp tối có mặt nạ là dải gradient chéo 101°, quét từ trái sang phải, làm lộ dần ảnh sáng. Chạy xong thì xoá lớp tối.
2. **Tia nắng**: 3 dải gradient trắng ấm, xoay 15–19°, chế độ hoà trộn `soft-light`, làm mờ 14px. Hiện dần theo nắng, tắt dần khi `p` 1.7 → 2.2.
3. **Tiêu đề** "Thử nội thất trong phòng của bạn trước khi mua": hiện từng chữ. Mỗi chữ đi từ `translateY(0.6em) rotate(3deg) blur(14px)`, mờ hẳn, tới vị trí thật. Mỗi chữ chạy 1.1 giây, chữ sau trễ hơn chữ trước 75ms. Chữ đầu tiên bắt đầu ở giây 0.5.
4. Đoạn mô tả hiện ở giây 1.3, hai nút hiện ở giây 1.5.
5. **Đường đo** "Tường 420 cm" (ngang) và "270 cm" (dọc) tự vẽ ra khi nắng đi được 45%. Cách vẽ: SVG `pathLength=1`, `stroke-dashoffset` chạy từ 1 về 0. Nhãn cm hiện ra sau khi nét vẽ được một nửa.

**Theo cuộn:**

- `p` 0 → 0.9: camera zoom vào từ 1 lên 1.13 lần, kiểu vào-ra.
- Chữ cảnh 1 mờ dần và trôi lên 44px khi `p` 0.62 → 0.86.
- Đường đo tường mờ đi khi `p` 0.75 → 0.95.

**Tương tác:** nút "Thử trong phòng của bạn" mở hộp thoại nhập kích thước phòng. Nút "Xem sản phẩm" cuộn xuống khu sản phẩm.

---

## Cảnh 2 · Đồ rơi vào chỗ (`p` 1 → 2.3)

**Ảnh:** `lop/suong-som/*.png` và bóng `bong/*.png`.
Đã bỏ khối "Nhà có trẻ nhỏ". Cảnh này chỉ dùng bàn tròn.

**Thứ tự rơi** (mỗi món mất 0.26 đơn vị `p`):

| Món      | Bắt đầu ở `p` |
| -------- | ------------- |
| thảm     | 1.02          |
| sofa     | 1.10          |
| cây      | 1.22          |
| ghế bành | 1.30          |
| đèn sàn  | 1.40          |
| kệ thấp  | 1.48          |
| bàn tròn | 1.60          |

**Mỗi món rơi như sau:**

1. **Khung nét đứt** báo trước chỗ đặt. Đó là viền đứt màu chính, nền trắng 13%. Hiện ra trong 0.1 trước khi món rơi, tắt dần sau khi món đã chạm sàn.
2. **Rơi:** món đồ đi từ phía trên khung hình xuống, `translateY` từ khoảng −(top + 0.9 × cao) về 0, dùng easing nảy. Khi bắt đầu rơi, món hơi nghiêng ±4° rồi thẳng lại. Độ trong suốt từ 0 lên 1 trong 20% đầu.
3. **Bóng tiếp đất (mới):** ảnh `bong/<món>.png` nằm dưới chân món đồ. Trong lúc rơi, bóng `scale` từ 0.4 lên 1 và độ đậm từ 0 lên 1. Món càng gần sàn thì bóng càng rõ và càng rộng.
4. **Chạm sàn:** món bị ép nhẹ (`scale(1.045, 0.93)`) rồi bật lại, khoảng 0.15 đơn vị `p`.
5. **Vòng sóng:** một hình elip trắng viền 1.6px dưới chân, phóng từ 0.7 lên 1.3 lần và mờ dần.
6. **Thảm** không rơi mà trải ra: `perspective rotateX(−70° → 0°)` kết hợp `scaleX(0.5 → 1)`.

**Đường đo hiện theo:**

| Đường đo    | Hiện ở `p` |
| ----------- | ---------- |
| Thảm 300 cm | 1.30–1.50  |
| sofa 228 cm | 1.36–1.56  |
| ghế 82 cm   | 1.56–1.72  |
| đèn 160 cm  | 1.66–1.82  |
| bàn Ø100 cm | 1.78–1.92  |

Tất cả mờ đi khi `p` 2.22–2.32.

**Chữ:** "Từng món tự tìm chỗ của mình" hiện khi `p` 0.98 → 1.14 và tắt khi `p` 2.24 → 2.34.

**Camera:**

- `p` 1.2 → 1.5: thu nhỏ về 1.
- `p` 2.05: lại zoom nhẹ lên 1.08.

---

## Cảnh 3 · Đổi bảng màu (`p` 2.3 → 3.3)

**Ảnh:** `lop/suong-som/`, `lop/dat-nung/`, `lop/reu-khoi/`. Mỗi bảng màu là một bộ lớp riêng, cùng tên file.

**Hiệu ứng đổi màu (1.3 giây, easing `cubic-bezier(.5,.05,.2,1)`):**

- Bộ lớp màu mới đặt chồng lên trên bộ cũ.
- `clip-path: circle()` mở rộng từ 0 tới 125%, tâm ở 52% ngang, 60% dọc (chỗ bàn trà).
- Cùng lúc, một **vòng sáng** trắng viền 2px, có quầng 60px, phóng từ 0 tới 250% chiều rộng và mờ dần.
- Đổi xong thì gỡ bộ lớp cũ.

**Tự đổi theo cuộn:**

| `p`       | Bảng màu  |
| --------- | --------- |
| < 2.62    | Sương sớm |
| 2.62–2.96 | Đất nung  |
| 2.96–3.4  | Rêu khói  |

**Tương tác:**

- Bảng nổi bên phải có 3 nút, mỗi nút gồm 3 chấm màu, tên và mô tả.
- Bấm nút nào thì đổi sang bảng đó và tắt chế độ tự đổi theo cuộn. Nút đang chọn có nền nhấn.
- Bảng nổi dùng kính mờ: blur 22px, nền trắng 84%.

**Các bảng màu:**

| Bảng      | Vải       | Gỗ        | Chấm thứ ba |
| --------- | --------- | --------- | ----------- |
| Sương sớm | `#7890A0` | `#C19B6C` | `#E6E0D8`   |
| Đất nung  | `#B4694C` | `#8A5E3F` | `#E3D9CC`   |
| Rêu khói  | `#6C7A5E` | `#5B4536` | `#BDBCB0`   |

**Chữ:** "Đổi màu cả phòng trong một chạm", hiện khi `p` 2.34 → 2.44 và tắt khi `p` 3.22 → 3.33.

---

## Cảnh 4 · Ngửa ảnh thành mặt bằng (`p` 3.25 → 3.62)

Đây là đoạn chuyển, chạy hoàn toàn theo cuộn. Gọi `u = vào-ra(seg(p, 3.25, 3.62))`.

**Khung phòng:**

- `perspective(1400px) translateY(u × 14%) rotateX(u × 64°) scale(1 − u × 0.28)`.
- Gốc xoay ở 50% ngang, 88% dọc.
- Làm mờ `blur(u × 7px)` (tắt trên mobile).
- Độ trong suốt giảm khi `u` đi từ 0.45 tới 0.95.

**Mặt bằng `mat-bang.svg`:**

- Hiện dần khi `u` đi từ 0.4 tới 0.92.
- Đi từ `rotateX(−60°) translateY(−16%) scale(0.72)` về thẳng.

Kết quả: căn phòng như ngả ra sau, nằm xuống thành bản vẽ nhìn từ trên.

Đoạn ngược lại, từ mặt bằng về phòng, chạy khi `p` 4.15 → 4.45.

---

## Cảnh 5 · Mặt bằng, chọn set đồ theo shop (`p` 3.5 → 4.25)

**Ảnh:** `mat-bang.svg`. File có 3 nhóm, mỗi nhóm là đồ của một shop:

| id nhóm           | Shop     | Món                  |
| ----------------- | -------- | -------------------- |
| `shop-A-nha-may`  | Nhà Mây  | sofa, ghế bành, thảm |
| `shop-B-moc-an`   | Mộc An   | bàn tròn, kệ thấp    |
| `shop-C-den-hien` | Đèn Hiên | đèn sàn              |

**Danh sách shop** bên phải:

- Mỗi dòng có huy hiệu A/B/C, tên shop, món, thời gian giao và phí giao.
- Dòng cuối là tổng "Cả phòng, gồm phí giao 33.415.000₫".

**Hiệu ứng khi chọn một shop:**

1. Nhóm của các shop khác mờ xuống 16%, chuyển trong 0.45 giây.
2. **Hiệu ứng mới:** từng món trong nhóm được chọn bật lên lần lượt: `scale 0.92 → 1`, `translateY 6px → 0`, easing nảy, mỗi món trễ 60ms. Bóng của món đậm lên cùng lúc.
3. Huy hiệu chữ cái của shop đó nhún nhẹ một lần: `scale 1 → 1.2 → 1`, 300ms.
4. Dòng shop bên phải có nền nhấn.

**Khi nào chọn:**

- Theo cuộn:

| `p`                   | Shop được chọn               |
| --------------------- | ---------------------------- |
| 3.68–3.84             | A                            |
| 3.84–3.97             | B                            |
| 3.97–4.06             | C                            |
| ngoài các khoảng trên | không chọn, hiện đủ cả phòng |

- Rê chuột hoặc focus vào một dòng shop thì chọn shop đó ngay, không đợi cuộn.

**Chữ:** "Nhìn từ trên xuống, rõ shop nào giao món nào".

---

## Cảnh 6 · Giá từng món, kết thúc mở đầu (`p` 4.4 → 5)

**Ảnh:** quay về phòng đủ đồ, giữ bảng màu đang chọn.

**Nhãn giá** (6 nhãn, kính mờ):

- Mỗi nhãn có tên món ở dòng trên (chữ phụ) và giá ở dòng dưới (16px, đậm).
- Bên dưới có cây kim mảnh màu chính dài 18px và một chấm tròn 9px chỉ vào món.
- Bật lên lần lượt: `scale 0.4 → 1` và `translateY 30px → 0`, easing nảy, mỗi nhãn trễ 0.05 đơn vị `p` sau nhãn trước.
- Bấm nhãn thì sang trang sản phẩm đó.

**Chữ:** "Căn phòng này xong rồi. Giờ tới phòng của bạn." cùng nút lớn "Thử trong phòng của bạn".

Parallax vẫn chạy trong cảnh này.

---

## Khu sản phẩm (sau đoạn mở đầu)

Bề mặt đặc, không có kính mờ, chuyển động 150–250ms.

**Ảnh:** `san-pham/*.jpg` (512×512, nền xám nhạt `#EBEEF2`; nền thẻ để cùng màu này).

**Thẻ sản phẩm** gồm:

- ảnh vuông hơi đứng (1 : 0.92)
- giá
- tên
- kích thước
- tồn kho và tên shop
- một dòng trạng thái có icon
- nút "Thêm vào giỏ"

**Hover thẻ:**

1. **Hai thước đo tự chạy ra:** thước ngang (chiều rộng) và thước dọc (chiều cao), mỗi thước có vạch hai đầu và nhãn cm. Vẽ bằng SVG `pathLength=1`, `stroke-dashoffset` chạy từ 1 về 0 trong 0.9 giây, easing mượt. Thước ngang vẽ trước, thước dọc trễ 120ms. Nhãn cm hiện dần sau khi nét vẽ xong 50%.
2. Ảnh nhích lên `translateY(−1.5%) scale(1.02)` trong 0.7 giây.
3. Bóng của thẻ đậm hơn một chút.

Trên mobile không có hover. Khi đó cho thước đo luôn hiện sẵn, hoặc chạy một lần khi thẻ cuộn vào màn hình.

**Bấm "Thêm vào giỏ":**

- Một bản sao ảnh sản phẩm bay theo đường cong tới icon giỏ hàng: thu nhỏ từ 1 xuống 0.04, xoay −8°, mất 850ms.
- Khi tới nơi, icon giỏ nảy lên (`translateY(−8px) scale(1.12)`) và huy hiệu số tăng thêm 1.
- Chữ trên nút đổi thành "Đã thêm vào giỏ" trong 1.4 giây.

**Bộ lọc dạng chip:**

- "Tất cả" và "Hợp với nhà bạn".
- Bấm "Hợp với nhà bạn" thì mở thêm 3 chip: "Góc bo tròn", "Không có kính", "Cố định được vào tường".
- Lọc xong mà không còn món nào thì hiện câu gợi ý bỏ bớt điều kiện.

---

## Bốn câu hỏi trước khi xuống tiền

**Bên trái:** 4 tab dạng chữ lớn.

- Tab đang chọn: chữ đậm, thụt vào 14px, bên phải có thước nhỏ chạy ra (`scaleX 0 → 1`, 0.4 giây).

**Bên phải:** ảnh và nội dung của tab, đổi bằng hiệu ứng `opacity 0.2 → 1` cùng `translateY 14px → 0`, 450ms.

| Tab                        | Ảnh                                                                        | Nội dung                                                                 |
| -------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Có vừa không, đặt ở đâu?   | `phong-du-do-suong-som` cắt khung                                          | 3 dòng trạng thái                                                        |
| Màu nào đi với màu nào?    | 3 ảnh phòng đủ đồ, mỗi ảnh một bảng màu, cắt thành 3 dải dọc đặt cạnh nhau | —                                                                        |
| Ai giao, bao giờ tới?      | ảnh phòng                                                                  | danh sách 3 shop kèm icon xe                                             |
| Có hợp với nhà mình không? | ảnh `san-pham/6-ban-chu-nhat-thot`                                         | hỏi "Nhà bạn có trẻ nhỏ hoặc người lớn tuổi không?" với 2 nút Có / Không |

Ở tab cuối:

- Chọn **Có**: hiện cảnh báo góc nhọn kèm link "Xem mẫu bo tròn". Bấm link thì bật bộ lọc "Góc bo tròn" ở khu sản phẩm.
- Chọn **Không**: hiện lời nhắc chừa lối đi quanh bàn.

---

## Phòng bạn còn trống chỗ nào? và hộp thoại

**Khối này:**

- Nền là `phong-trong.jpg`, phía trên phủ gradient sáng.
- Tiêu đề lớn và nút "Thử trong phòng của bạn".

**Hộp thoại:**

- Mở ra bằng `translateY(40px) scale(0.96) → 0`, 0.5 giây. Nền phía sau làm mờ 6px.
- Có 2 ô nhập: chiều ngang và chiều sâu (cm).
- Dưới ô nhập là mặt bằng mini vẽ lại ngay khi gõ.
- Dòng kết quả có 3 trường hợp:
  - Vừa: "Vừa phòng khách, còn lối đi X cm"
  - Hụt chiều ngang: "Tường hụt X cm…"
  - Lối đi chật: "lối đi chỉ còn X cm, hơi chật"

---

## Danh sách ảnh

| Thư mục                     | Dùng cho                                                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------------------------- |
| `phong/phong-trong.jpg`     | nền cảnh 1–6 và khối cuối trang                                                                          |
| `phong/phong-trong-toi.jpg` | lớp tối cho hiệu ứng nắng quét                                                                           |
| `phong/phong-du-do-*.jpg`   | ảnh phẳng đủ đồ theo từng bảng màu: dùng cho bản tĩnh (giảm chuyển động) và tab "Màu nào đi với màu nào" |
| `lop/<bảng-màu>/*.png`      | 7 lớp đồ tách nền cho mỗi bảng màu (thảm, sofa, cây, ghế bành, đèn sàn, kệ thấp, bàn tròn)               |
| `bong/*.png`                | bóng tiếp đất dưới đồ khi rơi                                                                            |
| `vi-tri-lop.json`           | vị trí %, thứ tự rơi, độ sâu parallax, vị trí bóng của từng lớp                                          |
| `mat-bang.svg`              | mặt bằng cảnh 4–5, có sẵn id nhóm theo shop                                                              |
| `san-pham/*.jpg`            | ảnh thẻ sản phẩm                                                                                         |

**Lưu ý khi ghép:**

- Các lớp bắt buộc xếp chồng theo thứ tự trong `vi-tri-lop.json`: thảm dưới cùng, bàn tròn trên cùng. Bóng của mỗi món nằm ngay dưới món đó.
- Thứ tự lớp quyết định món nào che món nào, nên không được đảo.
