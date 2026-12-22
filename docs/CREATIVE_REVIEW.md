# CREATIVE REVIEW — Đánh giá độc lập sau P7

Ngày: 22/12/2026. Người đánh giá: hội đồng giả định (Claude), không thiên vị mã nguồn.

## Phương pháp
- Bản production local (`next start`), Playwright điều khiển Chrome headless trên Windows, giả lập cảm ứng và DPR 2.
- Đi trọn S01→S07 ở 390×844, 320×568, 375×667, 393×852, 430×932, 1440×900 và 390×844 reduced-motion.
- FPS đo ở một lượt riêng không chụp ảnh (CPU 1× và 4×). Độ sáng là luminance trung bình của ảnh chụp.
- **Chưa thử iPhone thật, chưa thử Safari, chưa nghe âm thanh bằng tai.** Chrome headless vẽ bằng CPU nên số FPS không đại diện cho iPhone.
- Ảnh minh chứng (trạng thái P7, tức ảnh "trước"): `docs/screenshots/p8-review/`. Tên ảnh trong báo cáo dạng `390x844-11-s02-open-2.2s` tương ứng file `.png` cùng tên.


## 1. Điểm tổng thể: **70 / 100**

| Tiêu chí | Điểm | Lý do chính (có bằng chứng) |
|---|---|---|
| Visual Design | 13/20 | Chất liệu tốt ở thẻ kraft, phong bì, sáp và thủy tinh quả cầu. Tuy vậy nhiều khung có khoảng trống chết (S01, S04), hộp quà khi mở thì phẳng, và mặt tuyết trong quả cầu là một mảng trắng đều |
| Motion Design | 14/20 | Ý tưởng máy quay có thật (đẩy, lia, đổi tiêu cự, kéo ra), mở quà 3 nhịp, dòng sáng chảy dọc dây đèn. Nhưng có 3 chuyển cảnh lộ "mối nối" (hai đường chân trời, khối giấy trắng, cảnh cũ còn lơ lửng) |
| Emotional Experience | 14/20 | Câu chuyện Đốm Sáng rõ ràng, thư chân thành. Nhưng lá thư mất ~16s mới hiện nút, là đoạn chói nhất cả hành trình, và đúng vào lúc cần riêng tư nhất |
| Mobile UX | 11/15 | Không tràn ngang ở cả 7 cấu hình, nút nằm trong vùng ngón cái. Tuy vậy thẻ nhỏ ở S04 có chữ khoảng 7px (không đọc được), quả cầu ở 320px chỉ 167px, và chữ ở S01 bị ép thành cột hẹp |
| Creativity & Originality | 7/10 | "Đốm Sáng" và kết thúc bằng quả cầu tuyết là ý tưởng riêng, có giá trị. Bảng màu navy, vàng, serif nghiêng, trăng và bokeh thì quen thuộc |
| Performance | 8/10 | Khi đã vào cảnh: ~60fps (CPU 4× vẫn 53–60fps). Khi mount cảnh mới có khung dài 233–350ms. Canvas tuyết trong cầu bị cấp 4,7 megapixel cho một quả cầu 351px |
| Polish & Detail | 3/5 | 0 lỗi console, 0 tràn ngang. Còn vài lỗi nhỏ lộ ra: số chương lật bị cắt, chữ chương đè lên cành cây, nút hiện trước khi lời nhắn viết xong |

**Kết luận:** hành trình đã tròn và có ý tưởng riêng. Nhưng chưa đạt mức "cao cấp, nghệ thuật". Lý do không phải thiếu hiệu ứng, mà là các **mối nối giữa cảnh** và các **mảng chất liệu lớn** (giấy thư, tuyết trong cầu, lòng hộp quà) chưa được làm kỹ bằng các chi tiết nhỏ. Sửa nhóm Critical và High dưới đây thì ước tính đạt khoảng 80–83 điểm.

## 2. Điểm từng phân cảnh (cùng thang 7 tiêu chí: V/20 · M/20 · E/20 · UX/15 · C/10 · P/10 · Po/5)

| Cảnh | V | M | E | UX | C | P | Po | **Tổng** |
|---|---|---|---|---|---|---|---|---|
| S01 The Beginning | 13 | 14 | 13 | 11 | 6 | 9 | 3 | **69** |
| S02 The Secret Gift | 12 | 14 | 13 | 11 | 6 | 8 | 2 | **66** |
| S03 The Christmas Tree | 14 | 15 | 15 | 12 | 7 | 9 | 3 | **75** |
| S04 Little Wishes | 13 | 14 | 14 | 10 | 7 | 9 | 3 | **70** |
| S05 A Letter for You | 15 | 15 | 15 | 12 | 7 | 9 | 3 | **76** |
| S06 Make a Wish | 13 | 13 | 14 | 12 | 7 | 10 | 3 | **72** |
| S07 The Final Moment | 14 | 15 | 15 | 10 | 8 | 8 | 3 | **73** |

S07 phải là cảnh đẹp nhất nhưng hiện chỉ đứng thứ ba.

## 3. Đánh giá chi tiết từng cảnh

**S01 — The Beginning (69).** Ảnh: `390x844-01…04`, `320x568-01`, `1440x900-01`.
- **3 giây đầu:**
  - Thẻ tiêu đề "A LITTLE CHRISTMAS FOR YOU" và letterbox tạo được cảm giác "phim bắt đầu". Tốt.
  - Ở 0.5s màn hình gần như đen hoàn toàn. Chấp nhận được.
- **Typography:**
  - "Merry / Christmas" lệch dòng kiểu poster: đẹp.
  - Hai câu dẫn bị giới hạn `max-w-[21ch]` và `[19ch]` cộng `text-balance`, thành 3 dòng ngắn ("Giữa rất nhiều / điều đặc biệt của / mùa Giáng sinh..."). Kết quả là một cột hẹp chỉ chiếm ~45% bề ngang, nửa phải màn hình trống.
- **Bố cục:**
  - Khoảng trống chết từ 42% đến 65% chiều cao (giữa chữ và phong cảnh).
  - Nút CTA đè lên cây xa ở 320px.
- **Bầu trời và tuyết:**
  - Có chiều sâu: tuyết 3 lớp, bokeh, hàng thông xa.
  - Hàng thông xa là các tam giác lặp đều, trông như clip-art.
- **Nút khám phá:** pill viền vàng, rõ, đúng vùng ngón cái. Công tắc nhạc nhỏ và mờ (cần đo vùng chạm thật).
- **Có muốn đi tiếp không:** có. Cảnh tạo được sự tò mò, nhưng chưa có một hình ảnh nào để nhớ.

**S02 — The Secret Gift (66).** Ảnh: `390x844-07…13`.
- **Hộp đóng:** ổn ở mức minh họa phẳng, có hoa văn chìm. Nhưng có các lỗi sau:
  - Phối cảnh nắp không khớp thân: mặt trên nắp chỉ là một dải mảnh, trong khi mặt bên lộ rõ.
  - Nơ phẳng, nút thắt vón cục.
  - Hộp lệch trái, trong khi `DESIGN_SYSTEM` §5 ghi "giữa-phải".
  - Nửa dưới màn hình là mặt tuyết trống.
- **Khi mở (ảnh 1.5s):**
  - Lòng hộp chỉ là một hình bình hành phát sáng: không có thành trong, không có độ sâu.
  - Nắp nằm trên tuyết là một tấm phẳng **mất hết ruy băng và nơ**. Ruy băng biến mất chứ không "tuột xuống hai cạnh" như storyboard.
  - Tia sáng rộng, màu be xám, làm bầu trời ngả xám ô-liu (luminance tăng từ 17,9 lên 21,1%). Trông giống "rương game" hơn là ánh sáng ấm.
- **Bất ngờ:** khoảnh khắc Đốm Sáng nổi lên quá nhỏ và ngắn. Ở ~2.2s cây thông đã trượt vào.
- **Chuyển S02→S03 (ảnh 2.2s): lỗi rõ nhất của cả site.**
  - Có **hai đường chân trời cùng lúc**: mặt tuyết S03 nằm giữa màn hình, mặt tuyết S02 nằm dưới.
  - Có hai mép ngang của một lớp bán trong suốt (y≈188 và y≈512 css px).
  - Số chương "02/03" lật bị cắt.
- **Tính liên tục của Đốm Sáng:** tốt. Nó dẫn mắt từ hộp lên ngọn cây.

**S03 — The Christmas Tree (75).** Ảnh: `390x844-14…18`.
- **Dáng cây:**
  - Có tầng, có viền lá kim, nhưng silhouette tổng thể vẫn là một hình nón hẹp, cân.
  - Các vệt sáng dọc trên từng tầng (vai cành và lá kim) đọc như nếp rèm hoặc sọc rơm, không giống lá thông.
  - Các mẩu "tuyết đọng" trắng trông như vết xước.
- **Trước và sau khi thắp:**
  - Trước khi thắp, cây đã xanh tươi và quả châu đã rực màu. Cảm giác "dưới ánh trăng" yếu, nên độ chênh khi thắp chủ yếu chỉ đến từ bóng đèn.
  - Luminance chỉ tăng nhẹ (khoảng 18 lên 19%). Đây là "phép màu" mà người nhận vừa tạo ra, nhưng nhìn không khác bao nhiêu.
  - Trong lúc thắp (1.4–2.4s), cả cây ngả vàng ô-liu (cùng lỗi đã ghi ở P4).
- **Đèn và quả châu:** phần thuyết phục nhất. Bóng ấm, quầng mềm, dòng sáng chạy đúng xoắn ốc.
- **Ngôi sao:** đẹp. Hai tia mảnh dài trông như ống ngắm, hơi kỹ thuật.
- **Lời nhắn:** cỡ chữ lead, màu vàng, đặt trên cùng. Nút "Đi tiếp nào" đã hiện đủ trong khi lời nhắn mới viết tới "ánh đ…".
- **Hiệu năng:** 60fps khi thắp và khi đã sáng. CPU 4×: 55fps, p95 33ms.

**S04 — Little Wishes (70).** Ảnh: `390x844-20…30`, `320x568-13`.
- **Thẻ kraft:** đẹp nhất về chất liệu. Thớ giấy, khoen, dây, chữ Dancing Script đọc tốt (~16px).
- **Ba hộp:**
  - Khác nhau rõ về dáng và cách mở.
  - **Hộp #2 khi mở thành một tấm chữ thập xanh phẳng**, không còn đọc được là "cánh hoa".
- **Bố cục:**
  - Có một dải trống ~340 css px giữa thẻ và hộp ở 390×844.
  - Cành cây ở mép trên có sọc dọc vàng nhạt.
  - Chữ chương "04/07" đè lên dây đèn.
- **Bộ sưu tập ba thẻ:** **chữ khoảng 7–8px, không đọc được**, vi phạm quy tắc "không chữ nhỏ hơn 12px". Thẻ trái và thẻ phải sát mép màn hình.
- **Animation:** đung đưa con lắc tự nhiên. Ba tính cách khác nhau: kim tuyến, sao bay, bông tuyết tan.

**S05 — A Letter for You (76).** Ảnh: `390x844-32…41`.
- **Phong bì và con dấu:** đẹp. Sáp có mép chảy, tim dập nổi, lót pine bông tuyết vàng là một bất ngờ thị giác tốt.
- **Mở thư:** con dấu nhấc nguyên vẹn, nắp lật, thư trượt lên, gấp ba mở ra. Mạch lạc.
- **Typography:**
  - Cormorant 500 khoảng 19px, line-height ~1.6, lề tốt. Đọc thoải mái ở 390px và 320px.
  - Lời chào, dòng berry và chữ ký "Anh" bằng script là cách phân vai đúng.
- **Độ sáng:** **tờ thư là khung hình chói nhất cả site**. Luminance trung bình 56%, 55,7% số pixel sáng trên 70%. Giới hạn trong `DESIGN_SYSTEM` §2.5 là khoảng 35%. Nền vẫn là navy lạnh, không có "ánh nến": color script ghi lạnh 20 / ấm 80, thực tế gần như ngược lại.
- **Nhịp:**
  - Từ lúc chạm phong bì tới khi nút hiện là **~16.3s** nếu không chạm (đo ở 4 viewport: 16.3–17.0s).
  - Chi tiết: mở thư 3.0s + viết khoảng 10.5s (thân 55 ký tự/s, lời chào và dòng kết 26 ký tự/s, chữ ký 6 ký tự/s, nghỉ 450ms × 4 + 650ms, nét đuôi 0.8s) + chờ nút 1.8s.
  - Chạm để hiện hết vẫn hoạt động tốt.
- **Rời cảnh (ảnh `t56-0.7s`):** thư gấp lại thành **một khối chữ nhật kem trơn, không chữ, không nếp, cạnh cứng**. Trông như placeholder, ngay sau khoảnh khắc xúc động nhất.

**S06 — Make a Wish (72).** Ảnh: `390x844-41…47`.
- **Bình yên:** có. Nền tối thêm, tuyết gần như dừng, luminance 14%.
- **Vòng thở:** quá mảnh và mờ. Ở ảnh chụp gần như không nhận ra là đang "thở", nên mất vai trò dẫn nhịp thở.
- **Quả cầu:** highlight và viền thủy tinh tốt. **Gò tuyết là mảng trắng đều, chói nhất khung**, kéo mắt khỏi cây. Đế gỗ hơi bóng như nhựa.
- **Lời mời:** một dòng chữ nhỏ ở trên. Nửa trên màn hình là trời trống. Đây là khoảng lặng có chủ ý, chấp nhận được.
- **Sao băng:** rõ nhưng nhỏ, nằm ở góc trên-trái. Đúng tinh thần, không cần to hơn.
- **Nút ở 4s:** đo được 3.97–4.18s. Xem đề xuất H8.

**S07 — The Final Moment (73).** Ảnh: `390x844-48…54`, `320x568-24`, `1440x900-24`.
- **Kéo máy quay ra:** đây là ý tưởng mạnh nhất site. Nhưng khung mở đầu (0.3–1.3s) có vấn đề:
  - Trời bên trong cầu xám phẳng, mặt tuyết trắng phủ ~45% màn hình.
  - Luminance 37–40%, vượt giới hạn 35%. Cảnh "ấm nhất" lại mở bằng một khung xám trắng.
- **Quả cầu:** highlight cong và viền kép tốt. Bên trong:
  - Tuyết là đĩa trắng đều, không có kết cấu.
  - Quà quá nhỏ (hộp lớn của S02 chỉ còn khoảng 35px).
  - Cây ở cỡ này lộ rõ sọc dọc.
- **Đế:** hình nón cụt gỗ, viền vàng, biển sao. Sạch nhưng phổ thông.
- **Typography:**
  - "Merry Christmas" chỉ 33px ở 390px (đã bị hạ xuống `clamp(1.85rem, 8.5vw, 4rem)` để tránh nút HUD). "2026" cũng nhỏ.
  - Tiêu đề của cảnh đẹp nhất đang nhỏ hơn tiêu đề S01 (47px). Cảm giác là thiệp, không phải poster kết phim.
- **Lời kết:**
  - 4 kiểu chữ chồng trong ~250px: caption gợi ý, script, body, caption hoa. Phân cấp rối.
  - Caption "CHẠM ĐỂ LẮC QUẢ CẦU" nằm như một tiêu đề của lời chúc.
  - 320px: chữ "niềm vui." rơi xuống dòng riêng.
- **Ở 320px:** quả cầu chỉ 167px. Tiêu đề sát nút HUD (cách ~10px).
- **Lắc:** cầu nghiêng quanh chân đế, tuyết xoáy, 60fps. Dễ thương, đúng vai "đồ chơi".
- **Trọn vẹn:** có. Nhưng sẽ trọn hơn nếu đây thật sự là khung hình đẹp nhất.

## 4. Tính đồng nhất và câu chuyện
- **Đốm Sáng:** hoạt động như sợi chỉ đỏ ở S01→S03 và S05→S07. Đây là lý do 7 cảnh **gần thành một câu chuyện**.
- **Máy quay:** các chuyển cảnh đang lộ "mối nối", khiến cảm giác vẫn hơi giống 7 màn hình:
  - S01→S02: ảnh 0.35s gần như trống, rồi hộp hiện ra. Không đọc được là "đẩy vào".
  - S02→S03: hai đường chân trời cùng lúc.
  - S03→S04: nút "Đi tiếp nào" và cảnh cũ còn mờ ở giữa khung.
  - S04→S05: các thẻ cũ còn mờ trong nền. Chấp nhận được vì đây là đổi tiêu cự.
  - S05→S06: khối giấy trắng.
  - S06→S07: tốt.
- **Ánh sáng và color script:**
  - S01 lạnh, S03 ấm dần, S06 dịu mát: đúng.
  - **S05 không ấm**: nền navy, giấy trắng chói.
  - **S07 mở đầu xám**.
  - Đường cong cảm xúc vì vậy mất hai điểm ấm quan trọng nhất.
- **Typography:** hệ 3 font nhất quán.
  - Caption in hoa giãn chữ xuất hiện ở mọi cảnh ("CHẠM ĐỂ MỞ NHÉ!", "MỞ TỪNG MÓN MỘT NHÉ", "CHẠM VÀO NGÔI SAO"…). Chữ tiếng Việt in hoa có dấu làm mất giọng thủ thỉ, và lặp lại thì trở thành dấu hiệu template.
- **Micro-interaction:** phong phú: quả châu, thẻ quà, lắc cầu, tuyết dạt theo ngón tay. Không thừa.

## 5. Dấu hiệu thiếu chuyên nghiệp (đã kiểm tra chủ động)
| Dấu hiệu | Có? | Ở đâu |
|---|---|---|
| Giống template AI | Một phần | Navy, vàng, serif nghiêng, trăng, bokeh, caption hoa ở mọi cảnh |
| SVG thiếu chiều sâu | Có | Lòng hộp S02, nắp S02, hộp #2 S04 khi mở, tuyết trong cầu |
| Gradient hoặc glow thiếu tự nhiên | Có | Tia sáng S02 xám be. Cây ngả ô-liu khi thắp |
| Khoảng trắng dư thừa | Có | S01 giữa khung, S02 nửa dưới, S04 dải giữa |
| Vật thể lơ lửng | Nhẹ | Nắp S02 không có bóng rõ trên tuyết |
| Chuyển cảnh đột ngột | Có | 02→03, 05→06 |
| Animation máy móc | Không đáng kể | Lò xo và easing đã tốt |
| Lặp lại nhàm | Nhẹ | Cùng một kiểu caption hoa, cùng một nút pill ở mọi cảnh (nút thì chấp nhận được) |
| Trang trí rối mắt | Không | |
| Nội dung sến hoặc áp lực | Không | Câu dẫn nhẹ, không tỏ tình. "Người đẹp" xuất hiện 3 lần, là nội dung của chủ dự án nên không đổi |

## 6. Hành trình cảm xúc
| Cảnh | Mục tiêu | Thực tế | Thời gian chờ đo được |
|---|---|---|---|
| S01 | Tò mò | Đạt | CTA ~6.2s sau khi tải (chạm thì hiện ngay) |
| S02 | Bất ngờ | Một phần: mở hộp hay, khoảnh khắc "món quà" quá ngắn | Hộp hiện ~1.4s sau CTA |
| S03 | Thích thú | Đạt, nhưng độ chênh trước/sau thấp | Nút ~4.7s sau khi chạm sao |
| S04 | Vui vẻ | Đạt. Kết thúc bằng thẻ nhỏ không đọc được làm hụt | ~5.5s sau hộp cuối |
| S05 | Ấm áp | Nội dung đạt, ánh sáng không đạt, quá chậm | ~16.3s |
| S06 | Bình yên | Đạt | Nút ~4.0s |
| S07 | Trọn vẹn | Gần đạt | Nút mở lại ~7.1s |

Toàn hành trình nếu bấm ngay khi nút hiện: khoảng 100s (đo ở 390×844). Nhịp có hai đỉnh và hai thung lũng đúng thiết kế. Điểm nghẽn duy nhất là S05.

## 7. Hiệu năng sơ bộ (bằng chứng, chưa tối ưu)
| Đoạn | CPU bình thường (fps / khung dài nhất) | CPU 4× |
|---|---|---|
| S01 chờ | 57.5 / 217ms (lúc tải) | 57.1 |
| **Chuyển 01→02** | **37.3 / 350ms** | **31.9 / 383ms** |
| S02 mở quà và chuyển 02→03 | 58.4 / 83ms | 52.8 |
| S03 thắp / đã sáng | 59.8 / 60 | 54.9 / 59.6 |
| S04 ba hộp | 60 | 58–59 |
| **Chuyển 04→05** | **42.7 / 233ms** | **38.2 / 200ms** |
| S05 mở và viết | 59.7 | 59.2 |
| S06 thở / ước | 60 / 60 | 60 / 59.1 |
| S07 kéo ra | 56.5 / 66ms | 53 / 83ms |
| S07 chờ / lắc | 60 / 60 | 59.4 / 58.1 |

- **Khung dài khi vào cảnh mới:** chuyển 01→02 và 04→05 có khung 233–383ms. Rất có thể là chi phí mount cây SVG lớn cùng lúc với animation camera (cần xác nhận bằng trace ở P9). Người nhận sẽ thấy giật ngay đầu cú "đẩy vào", tức là ấn tượng chuyển động đầu tiên.
- **Canvas tuyết trong cầu S07 quá lớn:**
  - `fitCanvas` (`src/lib/canvas/resize.ts`) đo bằng `getBoundingClientRect`. Kích thước này **bao gồm transform scale 2.6** của cú kéo máy quay. `ResizeObserver` không bắt thay đổi transform, nên canvas giữ kích thước lúc phóng to.
  - Đo được: 2162×2162 (4,7 MP) ở 390px, 1616² ở 320px, 1788² ở 430px. Bản reduced-motion không có cú phóng to nên chỉ 463².
  - Hệ quả: tốn bộ nhớ canvas trên iOS (khoảng 19 MB cho riêng canvas này), và hạt tuyết bị vẽ nhỏ đi khoảng 3 lần.
- **Tổng canvas khi ở S07 (390px):** khoảng 9,6 MP (3 canvas toàn màn hình 780×1688, 1 canvas 585×1772, và canvas quả cầu).
- **SVG filter:** 0. **DOM:** khoảng 910 node. **JS heap:** 12–14 MB, ổn định.
- **Reduced-motion:** đi hết hành trình, nội dung đầy đủ, thư ~9.4s, 0 lỗi.
- **Console:** 0 lỗi, 0 cảnh báo ở cả 7 cấu hình. Tràn ngang 0 ở mọi cảnh và mọi cấu hình.

## 8. Đề xuất cải thiện

#### Critical — bắt buộc sửa
**C1. S05→S06: khối giấy trắng khi thư gấp lại**
- **Vấn đề:** ở 0.7s sau "Em đọc xong rồi" chỉ còn một hình chữ nhật kem trơn, không chữ, cạnh cứng.
- **Bằng chứng:** ảnh `390x844-40-t56-0.7s`.
- **Nguyên cớ:** lúc gấp, panel giữa không giữ chữ, nếp và bóng (chữ đã mờ trước khi gấp xong).
- **Cách sửa:**
  - Giữ chữ và nếp gấp trên panel trong lúc gấp.
  - Thêm bóng nếp và mép răng cưa vào khối đã gấp, cho khối thu nhỏ dần.
  - Hoặc làm thư mờ hẳn trước khi hai nếp đóng lại (≤0.35s).
- **Tác động:** khoảnh khắc rời thư liền mạch, không giống placeholder.
- **Rủi ro:** thấp. Phải giữ không lồng `preserve-3d` (an toàn Safari).

**C2. S02→S03: hai đường chân trời và mép lớp lộ ra**
- **Vấn đề:** trong lúc lia lên, mặt tuyết S03 xuất hiện giữa màn hình, mặt tuyết S02 vẫn ở dưới. Có thêm hai mép ngang của một lớp bán trong suốt.
- **Bằng chứng:** `390x844-11-s02-open-2.2s`, `1440x900-04`.
- **Nguyên cớ:** cảnh mới vào từ y −60svh trong khi mặt đất của cả hai cảnh đều hiện đầy đủ. Lớp nền hoặc spotlight của cảnh có mép cứng.
- **Cách sửa:**
  - Mặt tuyết S02 mờ đi trong nửa đầu cú lia.
  - Mặt tuyết S03 chỉ hiện ở nửa sau.
  - Thêm mask gradient dọc ở mép trên và mép dưới các lớp toàn khung của S02 và S03.
- **Tác động:** cú lia đọc được là một không gian liên tục, đúng tinh thần "máy quay liên tục".
- **Rủi ro:** thấp. Phải kiểm tra lại cả 6 viewport.

**C3. S04: bộ sưu tập ba thẻ không đọc được và dải trống giữa khung**
- **Vấn đề:** chữ trên thẻ nhỏ khoảng 7–8px. Dải trống khoảng 340px.
- **Bằng chứng:** `390x844-30-s04-done`, `320x568-13`.
- **Nguyên cớ:** thẻ được thu về tỷ lệ 0.4.
- **Cách sửa:**
  - Treo ba thẻ so le theo chiều dọc ở tỷ lệ khoảng 0.62–0.7 (chữ ≥12px), dùng chính dải trống ở giữa. Thẻ giữa thấp hơn, dây dài ngắn khác nhau.
  - Ở 320px kiểm tra chữ vẫn ≥12px, không tràn.
- **Tác động:** kết của S04 trở thành một "bộ sưu tập" đọc lại được. Bố cục cân hơn.
- **Rủi ro:** trung bình. Phải tính lại vị trí để không đè hộp và nút.

#### High — nâng cấp có ảnh hưởng lớn
**H1. S05: rút thời gian hiện thư từ ~10.5s xuống khoảng 7–7.5s (không đổi nội dung)**
- **Bằng chứng:** đo được 16.3s từ lúc chạm phong bì tới khi nút hiện.
- **Phương án:**
  - Thân thư 55 → 75 ký tự/s.
  - Lời chào và dòng kết 26 → 40 ký tự/s.
  - Nghỉ giữa đoạn 450 → 280ms, đoạn cuối 650 → 400ms.
  - Giữ nhịp chữ ký "Anh" và nét đuôi 0.8s, vì đây là chữ ký, cần chậm.
  - Nút hiện sau chữ ký 1.8 → 1.0s.
- **Ước tính:** viết khoảng 7.3s, tổng từ lúc chạm phong bì khoảng 11.3s. **Giữ nguyên chạm để hiện hết ngay.**
- **Tác động:** không còn cảm giác bị bắt chờ, mà vẫn đủ chậm để đọc.
- **Rủi ro:** quét quá nhanh trông "máy móc". 75 ký tự/s vẫn chậm hơn tốc độ đọc (khoảng 15–20 ký tự/s), nên người đọc vẫn đi sau ngòi bút.

**H2. S05: hạ độ chói tờ thư và thêm "ánh nến"**
- **Bằng chứng:** luminance 56%, giới hạn khoảng 35%.
- **Phương án:**
  - Giấy ngả ấm và tối hơn (khoảng #EADBC0 ở vùng sáng, tối dần về mép, vignette ấm ngay trên giấy).
  - Quầng ấm sau thư.
  - Nền chuyển ấm theo light rig (horizon warmth 0.45 → khoảng 0.6, bầu trời ngả nâu ấm ở đáy).
  - Mực giữ nguyên, tương phản vẫn ≥ 7:1 (sẽ đo).
- **Tác động:** đúng color script lạnh 20 / ấm 80. Đọc trong phòng tối không chói.
- **Rủi ro:** giấy tối quá thì bẩn. Cần chủ dự án xem trên iPhone.

**H3. Tuyết trong quả cầu (S06, S07): bớt chói, thêm kết cấu, và sửa khung mở đầu S07**
- **Bằng chứng:** S07 0.3–1.3s luminance 37–40%. Gò tuyết là mảng trắng đều.
- **Phương án:**
  - Gò tuyết dùng gradient xanh trăng → kem ấm có vũng sáng dưới cây, thêm vài gờ và bóng của quà.
  - Bầu trời trong cầu dùng cùng màu đêm với S03 đã thắp, không xám.
  - Khung cận cảnh S07 phải tối và ấm như S03.
- **Tác động:** cú kéo ra bắt đầu bằng một khung đẹp. Cây trở thành tiêu điểm.
- **Rủi ro:** thấp.

**H4. S07: phân cấp chữ của cảnh kết**
- **Phương án:**
  - "Merry Christmas" về khoảng 40–44px ở 390px.
  - "2026" dùng tinh thần `text-year`: lớn hơn, nét viền mảnh, khoảng 52px ở 390px.
  - Để tránh nút HUD: canh tiêu đề theo safe-area cộng thêm khoảng đệm, hoặc dời tiêu đề xuống dưới vùng HUD.
  - Gợi ý "chạm để lắc" chuyển thành caption chữ thường nằm ngay dưới đế, nhỏ và mờ hơn, không đứng như tiêu đề của lời chúc.
  - Credit giữ caption.
- **Tác động:** cảm giác poster kết phim, đúng "cảnh đẹp nhất".
- **Rủi ro:** chiếm chỗ của quả cầu. Phải cân cùng H5.

**H5. S07 ở 320×568: quả cầu từ 167px lên khoảng 200px**
- **Đánh giá:** khả thi, không làm chữ khó đọc. Cần thêm khoảng 40px chiều cao, vì tỷ lệ cầu là 1.22.
- **Lấy chỗ từ:**
  - Không giữ chỗ cố định 22px (`HINT_SPACE`) cho gợi ý. Đặt gợi ý đè lên vùng bóng dưới đế.
  - Lời nhắn từ 3 dòng xuống 2 dòng, bằng cách nới lề ngang ở màn hình ≤360px (sửa luôn lỗi "niềm vui." rơi dòng).
  - Thu khoảng cách tiêu đề → cầu → lời kết khoảng 10–15px.
  - Tổng khoảng 55px, đủ cho khoảng 200–210px.
  - H4 ở màn hình thấp giữ cỡ chữ hiện tại.
- **Rủi ro:** chồng lên nút "Mở lại món quà". Phải đo bằng Playwright ở 320×568 và 375×667.

**H6. S02: lòng hộp và nắp khi mở**
- **Phương án:**
  - Thêm thành trong (mặt sau tối và mặt bên trong có gradient), mép giấy dày ở miệng hộp.
  - Ruy băng và nơ ở lại trên nắp (đã cởi lỏng), không biến mất.
  - Nắp có bóng tiếp xúc rõ trên tuyết.
  - Tia sáng ấm hơn, hẹp hơn, opacity thấp hơn để bầu trời không ngả xám.
  - Giữ Đốm Sáng ở miệng hộp thêm khoảng 0.4s cho khoảnh khắc "món quà".
- **Tác động:** cú mở quà là "wow" đầu tiên (QA §9).
- **Rủi ro:** trung bình (đụng vào chuỗi animation đã duyệt). Phải giữ nguyên nhịp đã được chủ dự án duyệt ở P3.

**H7. Canvas tuyết trong cầu bị cấp theo kích thước lúc phóng to**
- **Bằng chứng:** 2162² ở 390px, so với 463² ở reduced-motion.
- **Phương án:** đo bằng `clientWidth`/`offsetWidth` (không chịu ảnh hưởng của transform) thay vì `getBoundingClientRect` cho canvas này, hoặc gọi `fit` lại khi cú kéo ra kết thúc.
- **Tác động:** giảm khoảng 19 MB bộ nhớ canvas trên iOS, hạt tuyết về đúng cỡ thiết kế.
- **Rủi ro:** thấp. Kiểm tra trong lúc phóng to tuyết vẫn đủ nét (có thể chấp nhận hơi mờ trong 3s kéo ra).

**H8. S06: nút điều ước xuất hiện ở 3.0s (fade 1.2s) thay vì 4s**
- **Đánh giá:**
  - Brief §4.5 yêu cầu nút tiếp tục hiện trong khoảng 2.5s. Đo hiện tại là 4.0s.
  - Vòng thở bắt đầu ở 1.5s. Hiện nút từ 3.0s và fade chậm 1.2s thì người nhận vẫn có trọn nửa nhịp hít vào trước khi nút rõ, mà không thấy bị giữ lại.
  - 2.5s là quá sớm cho câu "nhắm mắt lại", nên chọn 3.0s.
  - Giữ: chạm thì nút hiện sớm hơn, nhưng không trước 1.5s.
- **Kèm theo:** vòng thở rõ hơn một chút (opacity đỉnh khoảng 0.6 → 0.75, thêm một quầng rất nhẹ) để thật sự dẫn được nhịp thở.
- **Rủi ro:** thấp.

#### Medium — cải thiện chất lượng
- **M1. S01:**
  - Nới bề rộng câu dẫn lên khoảng 26–28ch, bỏ ép 3 dòng.
  - Dịch cụm chữ xuống khoảng 1/3 trên để thu khoảng trống giữa.
  - Ở 320px, nhích cây xa để không bị nút đè.
  - Rủi ro: thấp.
- **M2. S03, độ chênh trước/sau khi thắp:**
  - Trước khi thắp: cây và quả châu tối hơn, lạnh hơn (giảm độ bão hòa khoảng 30%, viền trăng rõ hơn).
  - Khi thắp: quả châu "bừng màu" theo đầu sáng.
  - Sửa sắc ô-liu khi thắp (lớp ấm dùng màu cam ấm, không dùng vàng chanh).
  - Rủi ro: cây đã được duyệt ở P4, nên hỏi chủ dự án trước.
- **M3. S03:**
  - Nút "Đi tiếp nào" chỉ hiện sau khi lời nhắn viết xong khoảng 0.6s.
  - Lời nhắn dùng chữ cream có quầng nhẹ thay vì vàng nhỏ.
- **M4. S03→S04:** cảnh cũ (nút, câu hỏi) mờ nhanh hơn để không còn bóng ma giữa khung.
- **M5. Khung dài khi mount cảnh (01→02, 04→05):** mount trước cảnh kế tiếp (ẩn) trong lúc cảnh hiện tại đang chờ, hoặc lùi các phần SVG nặng 1 frame sau khi camera bắt đầu. Ghi nhận ở đây, đo kỹ ở P9.
- **M6. S04 hộp #2 khi mở:** 4 cánh cần độ dày và bóng, cánh sau dựng nghiêng (scaleY khoảng 0.35, không nằm phẳng), để đọc được là "cánh hoa".
- **M7. Lá cây:** giảm độ tương phản của các vệt vai cành dọc (đang đọc như sọc rèm). Bớt các vệt "tuyết" trắng dài. Áp dụng cho S03, S04, S07 vì dùng chung `tree.ts`.
- **M8. HUD:**
  - Chữ chương đè cành ở S04: thêm vùng tối nhẹ phía sau HUD, hoặc hạ cành.
  - Tiêu đề S07 sát nút nhạc ở 320px (gộp vào H4).
- **M9. S01→S02 "đẩy vào":** giữ chữ mờ dần chậm hơn và cho hộp hiện muộn hơn 0.2s, để người nhận thấy được nền phóng về phía Đốm Sáng trước.

#### Low — đánh bóng
- **L1.** Số chương lật bị lộ hai số chồng nhau (ảnh 2.2s): thêm mask cho khung số.
- **L2.** Caption in hoa tiếng Việt ("CHẠM ĐỂ MỞ NHÉ!" và các câu tương tự) đổi sang chữ thường nghiêng nhỏ. Caption hoa chỉ giữ cho tiếng Anh (thẻ tiêu đề, credit). Không đổi câu chữ, chỉ đổi kiểu hiển thị.
- **L3.** `text-pretty` hoặc `balance` cho lời nhắn S07 để không còn chữ mồ côi.
- **L4.** Công tắc nhạc S01: đo và bảo đảm vùng chạm ≥44px, tăng tương phản viền.
- **L5.** Mặt trăng vẫn lộ ở lúc chuyển S05→S06 và trong nền S05: kiểm tra `moon` của light rig S05.

---


## Kế hoạch P8
Thực hiện theo thứ tự Critical → High → Medium có giá trị rõ → Low. Kết quả sau nâng cấp: `docs/VISUAL_POLISH_REPORT.md`.
