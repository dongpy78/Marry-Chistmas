# PROGRESS — Nhật ký tiến độ

Cập nhật lần cuối: 23/12/2026. Trạng thái: P0–P8 và P10 xong. Đã thêm **Scene 00 — The Christmas Countdown** (màn đếm ngược tới 25/12/2026 00:00 giờ Việt Nam, tự mở khóa vào S01). Chủ dự án đã thử bản đếm ngược 30 giây trên máy tính và iPhone, xác nhận hài lòng và cho phép commit + push lên `main` để Vercel tự cập nhật. P9 (QA trên iPhone thật theo checklist) chưa làm.

## 1. Các giai đoạn đã hoàn thành

| Giai đoạn | Nội dung | Trạng thái |
|---|---|---|
| P0 Scaffold | Next.js 16.5.3 (App Router, Turbopack) + TS strict + Tailwind v4 (`@theme`) + `motion` 15 + `lucide-react`; 3 font tự host có subset `vietnamese`; `gift.config.ts` + `gift.schema.ts` (kiểm tra lúc build, chuẩn hóa NFC); noindex (metadata, header `X-Robots-Tag`, `robots.txt`); header riêng tư | ✅ |
| P1 Nền tảng | `ExperienceProvider` (reducer + `sessionStorage` chỉ lưu key cảnh), `SceneStage` (cảnh chồng nhau, không `mode="wait"`), `CameraStore`, `SceneDirector` (light rig, color script), `SkyBackdrop`, `SnowCanvas` (xa/gần, 3 lớp sâu, bokeh, bắt sáng, gió giật, hero flake, ngón tay đẩy tuyết), `FxCanvas`, `Ember` + `EmberController`, `Atmosphere`, `Letterbox`, HUD, motion tier (full/lite/reduced) + `FrameBudget` tự hạ tier | ✅ |
| P2 Âm thanh | Hộp nhạc Web Audio: *Silent Night* (Sol trưởng, ♩≈62, có ritardando), scheduler lookahead, 4 lớp nhạc theo cảnh, reverb tự sinh, compressor bảo vệ; chuông ngũ cung lượng tử theo nhịp; mở khóa iOS bằng buffer im lặng; `AudioContext` **chỉ được tạo khi người nhận bật công tắc** | ✅ |
| P3 S01 + S02 | S01 (thẻ tiêu đề kiểu phim, letterbox, đèn cây xa bật sáng, tiêu đề poster căn trái, chạm để hiện hết, CTA + công tắc nhạc ở vùng ngón cái); S02 (Đốm Sáng chui vào khe nắp, chữ viết tay, idle 4 lớp, mở quà 3 nhịp, nắp nằm trên tuyết, Đốm Sáng nổi lên rồi bay đi, chạm lần 2 tua tới khoảnh khắc món quà) | ✅ đã duyệt (21/12) |
| P3 chỉnh theo góp ý | Vệt sáng chiếu xuống hộp quà S02 tăng 25% (alpha 0.11 → 0.14); giữ nguyên thời gian và chuyển động Đốm Sáng; công tắc nhạc vẫn mặc định tắt | ✅ |
| P4 S03 Cây thông | Xem mục 1.1 | ✅ đã duyệt (21/12) |
| P5 S04 Ba món quà nhỏ | Xem mục 1.2 | ✅ đã kiểm tra, chờ nghiệm thu chung ở P7 |
| P6 S05 Lá thư | Xem mục 1.3 | ✅ đã kiểm tra, chờ nghiệm thu chung ở P7 |
| P7 S06 Điều ước + S07 Quả cầu tuyết | Xem mục 1.4 | ✅ chủ dự án đã cho làm tiếp P8 |
| P8 Creative review + đánh bóng | Xem mục 1.5 và `docs/VISUAL_POLISH_REPORT.md` | ✅ đã kiểm tra, **chờ nghiệm thu P8** |
| P10 Bàn giao | Kiểm tra production cuối cùng, `README.md` (tự push GitHub, tự deploy Vercel) | ✅ |
| P11 Scene 00 Countdown | Màn đếm ngược "Món quà bí mật" trước 7 phân cảnh, giờ máy chủ `/api/time`, khoảnh khắc mở khóa. Chi tiết, kiến trúc và kết quả kiểm thử: `docs/COUNTDOWN.md` | ✅ chủ dự án đã duyệt (23/12) |

Cả 7 cảnh đã có nội dung thật. `ScenePlaceholder` đã bị xóa.

### 1.1 P4 — Scene 03 Cây thông (chi tiết)
- **Hình cây** (`src/lib/art/tree.ts`, seed 2026, sinh một lần lúc nạp module):
  - 7 tầng, mỗi tầng 5–10 chùm cành. Mỗi chùm có mép trên cong "vai" rồi rủ ở ngọn; mép dưới là các múi lá với nét lá kim.
  - 3 lớp độ sâu: chùm sau tối, chùm cạnh, chùm trước. Có khối tối trong mỗi tầng để tạo chiều sâu, và một ít tuyết đọng ở ngọn cành.
  - Ngọn nghiêng nhẹ. Thân cây và 3 hộp quà nhỏ dưới gốc (hộp cao đỏ, hộp rộng xanh, hộp tròn kem) sẽ dùng lại ở S04.
- **Dây đèn xoắn ốc** 3¼ vòng, đoạn sau cây mờ và bị cành che. Gồm 40 bóng trắng ấm + 6 bóng vàng, rải đều theo chiều dài dây.
- **9 quả châu:** đỏ bóng, vàng mờ, thủy tinh trong có phản chiếu cửa sổ, và 1 quả châu trái tim thủy tinh giấu ở tầng giữa bên phải.
- **Ngôi sao 8 tia** (4 dài, 4 ngắn). Trước khi thắp là viền thủy tinh mờ. Khi sáng có quầng và 2 tia mảnh xoay 30s/vòng.
- **Trước khi thắp:** cây dưới ánh trăng (viền `--c-moon` ở mép trên-trái, ánh trăng lạnh từ trên-trái); bóng đèn là chấm thủy tinh tối; Đốm Sáng bay từ S02 tới đỉnh cây và trôi nhẹ; gợi ý "chạm vào ngôi sao" + ripple.
- **Chạm Đốm Sáng / ngôi sao** (theo bảng thời gian STORYBOARD S03):
  - 0.0s: Đốm Sáng gật đầu.
  - 0.25s: sao bừng sáng, kèm chuông, hạt sáng và ánh lóe nhỏ tỏa từ ngôi sao.
  - 0.5–2.4s: "đầu sáng" chạy dọc dây từ ngọn xuống gốc. Từng bóng bật và nảy (0.6 → 1.25 → 1). Quả châu sáng lên khi đầu sáng đi qua. Ánh ấm và viền vàng lan dần từ trên xuống, có bụi sáng rơi theo.
  - 0.6s: mặt tuyết hắt ánh vàng, có quầng ấm sau cây; tuyết dày hơn và ấm hơn, bầu trời ấm dần.
  - 2.0s: nhạc thêm lớp hòa âm.
  - 2.6s: đèn "sống", sóng sáng chảy chậm từ trên xuống, không nhấp nháy ngẫu nhiên.
  - 2.8s: câu hỏi mờ đi, lời nhắn hiện kiểu viết tay.
  - 4.6s: nút "Đi tiếp nào".
- **Tương tác phụ:**
  - Chạm thân cây trước khi thắp: cây rung khẽ, tuyết rơi khỏi cành, ripple ở ngôi sao mạnh hơn.
  - Chạm lần nữa trong lúc thắp: hoàn tất ngay và hiện lời nhắn.
  - Sau khi sáng: chạm quả châu thì nó đung đưa quanh móc và kêu "ting" đúng gam. Quả châu trái tim kêu một hợp âm nhỏ và tỏa vài hạt sáng; không có gợi ý nào chỉ tới nó.
- **Reduced motion:** không rung, không đầu sáng chạy, không sóng đèn, không xoay tia; đèn và sao hiện bằng mờ dần; vòng vẽ dừng sau khi đèn sáng hẳn.
- Nội dung (câu hỏi, gợi ý, lời nhắn, nút) lấy từ `giftConfig.tree`.

### 1.2 P5 — Scene 04 Little Wishes (chi tiết)
- **Bố cục:** máy quay đã lia xuống gốc cây. Mép trên là cành dưới cùng của chính cây thông S03 (phóng to, đèn vẫn sáng, 2 nhóm đèn "thở" lệch pha bằng opacity). Giữa là thẻ quà treo. Dưới là 3 hộp trên mặt tuyết, chấm đếm, nút. Kích thước theo biến CSS (`--band`, `--tagtop`, `--bw`, `--tagw = min(72vw, 300px)`), nên ở 320px 3 hộp vẫn trên một hàng.
- **Ba hộp** (`src/components/art/WishBoxes.tsx`), mỗi hộp gồm nhiều lớp SVG, phần chuyển động bọc trong div:
  - #1 cao hẹp berry, ruy băng satin gold, nơ nhỏ, hoa văn thoi dập chìm. Nắp bật tung (lên, lộn 25°) rồi rơi lệch nảy một nhịp trên mép hộp. 24 mảnh kim tuyến (gold/berry/cream) bung trong phạm vi khoảng 160px quanh hộp.
  - #2 rộng thấp pine, ruy băng cream buộc chéo, hoa văn sao 4 cánh dập chìm. Nơ tự tháo (xoay, co, tan), giấy nắp rút đi, bốn mặt mở ra như cánh hoa (lò xo, so le 40–120ms); mặt trong có bông tuyết vàng nhỏ và ánh ấm.
  - #3 hộp mũ tròn cream sọc dập chìm, ruy băng berry, nơ lệch. Nắp vặn nhẹ (dải ruy băng trên nắp trượt ngang), nhấc lên chậm rồi tựa nghiêng vào mép sau.
  - Hộp đã mở giữ trạng thái mở, có cột sáng mảnh và ánh vàng hắt lên tuyết.
- **Thẻ quà** (`GiftTag.tsx`): giấy kraft (thớ giấy cố định theo seed, ánh ấm trên-trái, mép sẫm), 2 góc trên cắt vát, lỗ xỏ dây là lỗ thật (mask) với khoen gold, sợi dây vòng qua mép trên, viền in mảnh, hình in mờ ở góc (lấp lánh / ngôi sao / bông tuyết). Chữ Dancing Script 600 màu mực `text-tag`.
- **Treo và đung đưa:** gốc xoay ở đầu dây trong tán lá (dây chui sau lớp lá trước). Thả xuống bằng lò xo, góc bắt đầu 8° rồi tắt dần (springPendulum). #1 dùng lò xo nảy nhiều; #3 chậm. Thẻ cũ bị kéo lên khỏi khung (0.5s). Chạm thẻ thì thẻ đung đưa.
- **Hiệu ứng riêng:** #2 ngôi sao nhỏ bay theo đường cong từ hộp, có vệt bụi sáng, ghim vào góc trên-phải thẻ, rồi chữ sáng lần lượt từng từ (90ms, cream mờ → mực). #3 bông tuyết 6 cánh rơi chậm 1.8s (xoay 90°, to dần 1.5×), chạm thẻ thì tan thành 20 hạt vàng ấm, thẻ được chiếu sáng từ phía sau; tuyết toàn cảnh chậm 30% trong 3s.
- **Âm thanh** (chỉ khi bật): `wishPop`, `wishDream` (rải hợp âm lên), `wishWarm` (chuông trầm), `wishPin`, `wishMelt`, `wishesDone` (hợp âm), đều trong gam ngũ cung Sol.
- **Mở đủ ba:** sau thời gian đọc lời chúc cuối (≈2.5s sau khi hiệu ứng xong), thẻ lớn được kéo lên, 3 thẻ nhỏ (0.4×) treo cạnh nhau so le 120ms, 3 hộp cùng sáng một nhịp, hợp âm chuông, rồi nút "Còn một điều nữa...". Chạm hộp hoặc thẻ nhỏ để xem lại thẻ lớn; chạm thẻ lớn để quay về bộ ba.
- **Chạm dồn dập:** bỏ qua các lần chạm cách nhau < 320ms (dùng `event.timeStamp`); mỗi lần thả là một thẻ mới (khóa theo timestamp) nên không bao giờ kẹt animation.
- **Reduced motion:** không đung đưa, không kim tuyến, không sao bay, không bông tuyết; nắp/cánh về tư thế mở trong 0.35s, thẻ hiện bằng mờ dần, chữ sáng sẵn.
- Toàn bộ chữ lấy từ `giftConfig.wishes`. Mặt trăng được tắt trong cảnh này (trước đó lọt vào giữa khung, dưới gốc cây).

### 1.3 P6 — Scene 05 A Letter for You (chi tiết)
- **Vào cảnh:** Đốm Sáng rơi từ mép trên xuống thành một vệt mảnh (có bụi sáng), lặn vào con dấu; con dấu bắt đầu "thở" sáng chậm 4s. Phong bì nghiêng -3° và đung đưa rất nhẹ; caption `letter.hint` ở trên.
- **Phong bì** (`src/components/art/Envelope.tsx`): giấy cream có thớ, ánh sáng trên-trái, cánh đáy đổ bóng lên hai cánh bên, viền vàng mảnh bên trong, bóng mềm bên dưới. Lòng phong bì và mặt trong nắp lót pine có bông tuyết vàng nhỏ. Chữ "Gửi em" viết tay (`letter.envelopeLabel`).
- **Con dấu sáp tim:** mép sáp chảy không đều (seed cố định), vành dập nổi, trái tim nổi (bóng dưới-phải, sáng trên-trái), ngôi sao nhỏ dập ở giữa, vệt bóng cong. Có bóng đổ riêng, khi nhấc lên thì bóng lớn ra và mờ đi.
- **Mở thư (3.0s, chạm lần nữa thì tua ngay tới thư đã mở):** 0.0 con dấu phồng lên, bóc khỏi giấy nguyên vẹn, bay lên góc trên-phải rồi chờ · 0.4 nắp lật `rotateX` 0→180° có phồng giấy, lộ lớp lót · 1.0 thư gấp ba trượt lên, nghiêng nhẹ · 1.6 phong bì lui xuống và mờ, thư về giữa · 1.9 nếp trên mở, 2.3 nếp dưới mở (có bóng nếp) · 2.7 con dấu bay về góc dưới-phải thành "tem" · 3.0 chữ bắt đầu hiện.
- **3D an toàn cho Safari:** chỉ dùng `rotateX` + `transformPerspective` trên từng phần tử riêng, không lồng `preserve-3d`; mặt trước/mặt trong của nắp đổi bằng opacity ở góc 90°; thứ tự vẽ theo DOM nên không có z-fighting.
- **Giấy thư:** `--c-paper`, mép răng cưa nhẹ (clip-path cố định theo seed), ánh sáng trên-trái, 2 nếp gấp mờ ở 1/3 và 2/3, thớ giấy rất mờ.
- **Chữ:** thân thư dùng Cormorant Garamond 500 cỡ `text-letter` (dễ đọc, không dùng chữ viết tay cho đoạn dài). Chỉ lời chào đầu (to hơn), dòng kết màu berry và chữ ký "Anh" (1.7em, có nét gạch đuôi tự vẽ 0.8s) dùng Dancing Script. Mỗi đoạn hiện bằng mask quét ~55 ký tự/giây, nghỉ 450ms giữa các đoạn. Toàn bộ khoảng 9–12s; chạm vào thư thì hiện hết ngay.
- **Cuộn:** thư dài hơn khung thì cuộn bên trong tờ giấy, có viền mờ trên/dưới. Tự cuộn **mỗi đoạn một lần** (không cuộn theo từng dòng), chừa chỗ cho con tem; người nhận chạm/cuộn tay thì tự cuộn dừng hẳn.
- **Nút** "Em đọc xong rồi" hiện 1.8s sau chữ ký (0.9s nếu đã chạm hiện hết).
- **Rời cảnh:** con tem tan ra, Đốm Sáng thoát khỏi lớp sáp, thư gấp lại hai nếp, Đốm Sáng bay thẳng lên trời, thư hạ xuống và mờ, máy quay lia lên (tiltUp).
- **Reduced motion:** không đung đưa, không bay; phong bì mờ đi, thư hiện đã mở, chữ hiện từng đoạn không quét.
- Không thêm lời tỏ tình hay câu hỏi nào; nội dung đúng `giftConfig.letter`.

### 1.4 P7 — Scene 06 Make a Wish và Scene 07 Keepsake (chi tiết)
**Quả cầu tuyết dùng chung** (`src/components/art/SnowGlobe.tsx`, `GlobeWorld.tsx`, sao băng `ShootingStar.tsx`):
- **Thủy tinh:** mép tối dần và hơi lạnh (giả khúc xạ), vệt highlight cong lớn trên-trái, chấm phản chiếu nhỏ, vệt ấm phản chiếu đèn cây ở mép dưới-phải, vệt sáng mảnh mép phải, viền kép rất mảnh. Không phải một hình tròn phẳng.
- **Đế:** gỗ óc chó tối loe xuống, vân gỗ rất mờ và vệt bóng; cổ vàng ôm đáy cầu; viền vàng dưới chân; tấm biển nhỏ khắc ngôi sao; bóng đổ mềm.
- **Bên trong:** trời đêm có quầng ấm sau cây, gò tuyết có vũng sáng ấm, cây đã thắp (dùng lại các lớp của S03; đèn "thở" lệch pha bằng opacity; tia sao xoay chậm). Ở S07 có thêm hộp quà lớn của S02 đã mở (nắp nằm trên tuyết) và 3 hộp nhỏ của S04 đã mở. Đốm Sáng có mỏ neo riêng trong cầu.
- **Tuyết trong cầu:** canvas riêng (40 hạt ở S06, 55 ở S07; tier lite ít hơn), trọng lực nhỏ, lực cản cao, hạt bị giữ trong lòng cầu và nằm lại trên gò tuyết. Vòng vẽ **tự ngủ** khi mọi hạt đã nằm yên. Mô phỏng nằm trong class thuần (`GlobeSnowSim`), điều khiển qua `useImperativeHandle`. Canvas bị hủy khi rời cảnh.

**S06:**
- 0.3s lời mời `wish.prompt` hiện mờ dần. 0.5s Đốm Sáng từ trên trời (nơi nó rời S05) bay vào quả cầu. Khi nó tới, cầu rung nhẹ, tuyết bên trong bay lên, có một nốt hộp nhạc.
- 1.5s khoảnh khắc tĩnh lặng: hai vòng sáng mảnh "thở" 8s/nhịp quanh cầu, nền tối thêm 15%, tuyết toàn cảnh gần như dừng (×0.12), nhạc chỉ còn giai điệu và nhỏ lại (0.18).
- Nút `wish.cta` hiện ở 4s. Chạm màn hình thì nút hiện sớm hơn, nhưng không sớm hơn 1.5s. Không có ô nhập, không lưu gì.
- Bấm nút:
  - vòng sáng nở ra rồi tắt, lòng cầu lóe ấm;
  - 0.4s Đốm Sáng xuyên qua thủy tinh bay lên trời, nhỏ lại và sáng hơn;
  - 1.4s nó vụt thành sao băng (đầu sáng, đuôi gradient 220px), kèm chuông sao băng; ở tier full thêm 2 sao băng nhỏ;
  - 2.2s nhạc và tuyết trở lại;
  - 2.6s `wish.after` hiện kiểu viết tay;
  - 6.0s sang S07.
- Mặt trăng được tắt ở S06 và S07, vì ảnh chụp cho thấy nó nằm sát quả cầu, gây rối mắt.

**S07:**
- 0.0s một dải sáng ấm quét ngang (opacity ≤ 0.35), như vệt còn lại của sao băng.
- Cảnh bắt đầu **bên trong** quả cầu: cận cảnh cây đã thắp, các hộp quà đã mở, tuyết xoáy, đèn bật lại một lượt. Tỷ lệ phóng ban đầu được tính để hình cầu luôn phủ kín màn hình (≥ 2.6).
- 0.8 → 3.8s **kéo máy quay ra** (scale → 1, easeDolly, 3s, chỉ dùng `transform`). Thủy tinh hiện dần từ 1.6s, đế từ 1.9s.
- 3.0s "Merry Christmas" trồi lên từng từ (mask). 3.6s "2026" (lấy từ `giftConfig.year`, nét viền mảnh) trồi lên từng chữ số, rồi một vệt sáng quét qua. Sau đó tiêu đề có vệt sáng lặp lại mỗi 7s.
  - Vệt sáng làm **chỉ bằng transform**: một cửa sổ hẹp trượt qua, bên trong là bản sao chữ màu sáng dịch ngược chiều. Không animate `background-position`.
- 3.7s Đốm Sáng hiện lại bên trong quả cầu và ở lại đó. 4.4s `finale.dedication` viết tay. 5.4s `finale.message`. 6.4s `finale.credit`. 6.9s nút "Mở lại món quà" (icon `RotateCcw`). 7.4s caption `finale.globeHint`, tự mờ sau 6s.
- **Trạng thái "sống mãi":**
  - Chạm quả cầu: cầu lắc ±5° quanh chân đế (0.8s), tuyết xoáy rồi lắng trong khoảng 6s, Đốm Sáng "gật", có nốt chuông. Chạm được nhiều lần, cooldown 0.6s.
  - Cứ 10–16s có một sao băng (lite: 20s, reduced: không có).
  - Desktop: quả cầu nghiêng ±3° theo chuột.
- **Bố cục:** tiêu đề trên, quả cầu giữa (đo chỗ trống bằng `ResizeObserver`), lời kết dưới. Quả cầu rộng tối đa 90% bề ngang và 440px, thu theo chiều cao (320×568: 163px; 390×844: 351px).
- **Mở lại:** dải letterbox trượt vào, màn hình mờ về đêm, quay về S01 (bỏ qua thẻ tiêu đề). **Lựa chọn âm thanh được giữ:**
  - nhạc không tắt mà nhỏ lại còn giai điệu (0.3);
  - công tắc ở S01 hiển thị đúng trạng thái đang bật;
  - nếu người nhận gạt tắt lúc này thì tắt hẳn ngay.
- **Reduced motion:** không kéo máy quay, không lắc, không sao băng; mọi thứ hiện bằng mờ dần trong khoảng 3s.

### 1.5 P8 — Creative review và đánh bóng (chi tiết)
- **Review:** `docs/CREATIVE_REVIEW.md`, chấm bản P7 được 70/100. Ảnh minh chứng ở `docs/screenshots/p8-review/`.
- **Khôi phục P7:** `git checkout p7-checkpoint`.
- **Đã làm** (danh sách đầy đủ, file và lý do ở `docs/VISUAL_POLISH_REPORT.md` §2):
  - **Critical:** C1, C2, C3.
  - **High:** H1–H8.
  - **Medium:** M1, M3, M4, M6, M8.
  - **Low:** L1–L5.
- **Chưa làm:**
  - M2, M7: cây đã duyệt ở P4, cần chủ dự án đồng ý.
  - M5, M9: để sang P9.
- **Nhịp mới:**

  | Hạng mục | P7 | P8 |
  |---|---|---|
  | Thư (từ lúc chạm phong bì tới nút) | ~16,3s | ~12,3s |
  | Nút S06 | 4s | 3s |
  | Nút S03 (hiện sau lời nhắn) | ~4,7s | ~5,9s |
  | Đốm Sáng ở miệng hộp S02 | | thêm 0.35s |

- Không đổi câu chữ hay kịch bản nào.
- Ảnh sau nâng cấp: `docs/screenshots/p8/`.

## 2. Đang làm
Không có. Scene 00 đã được duyệt và đưa lên `main` (Vercel tự triển khai).

## 3. Còn lại
- Nên xem lại trên iPhone thật **sau khi Vercel cập nhật**: đồng hồ đúng giờ, chạm hộp, và (nếu có thể) xem trực tiếp lúc 00:00 ngày 25/12.
- Đã ghi lại cho P9:
  - hiệu năng khi CPU chậm (xem mục 6.0 và 6.1);
  - khung dài khi mount cảnh 01→02 và 04→05 (M5, M9 trong `CREATIVE_REVIEW.md`).
- Cần chủ dự án quyết định: có sửa cây thông không (M2, M7; cây đã duyệt ở P4).
- **Chưa được phép:** P9 QA đầy đủ theo `QA_CHECKLIST.md` (có iPhone thật) · P10 README bàn giao + hướng dẫn tự deploy (**không tự deploy**).

## 4. Quyết định kỹ thuật mới (trong phạm vi đã thống nhất)
- **Phiên bản:** Next.js 16.5.3, React 19.3, `motion` 15 (import `motion/react`), Tailwind 4.3 nạp qua loader `@tailwindcss/turbopack` (mặc định của create-next-app bản này).
- **Scaffold** tạo ở thư mục tạm rồi chép vào dự án, vì `create-next-app` không chạy trong thư mục đã có `docs/`.
- **`CueRunner`** (`src/lib/motion/cues.ts`): chạy âm thanh, hạt và Đốm Sáng theo đồng hồ của chuỗi animation. Khi tua nhanh thì bỏ qua cue trang trí, cue thiết yếu vẫn luôn chạy. Có thêm cơ chế an toàn khi tab bị ẩn.
- **Grain** sinh bằng canvas lúc chạy (128px) thay vì file ảnh; không dùng `mix-blend-mode` trên lớp toàn màn hình.
- **Ánh lóe** (`flash`) tỏa tròn từ một điểm và giữ giới hạn 0.35.
- **Dev:** tham số `?scene=<id>` để nhảy thẳng tới cảnh (chỉ hoạt động khi `NODE_ENV=development`). `devIndicators: false`. `allowedDevOrigins` tự lấy IPv4 nội bộ của máy để điện thoại trong cùng Wi-Fi mở được bản dev (không ảnh hưởng bản build).
- Thư mục `.github/modernize/` không do dự án tạo (có thể do một extension của editor). Không đụng vào, chỉ thêm vào `globalIgnores` của ESLint.

### P4
- **Bóng đèn vẽ bằng canvas** (2 lớp: sau / trước tán lá) thay vì `<circle>` SVG + CSS var, nên tán lá SVG không phải vẽ lại mỗi frame. Ánh loang của đèn lên lá nằm trên 1 canvas tĩnh, chỉ vẽ trong lúc thắp. Đèn "sống" vẽ 30 lần/giây.
- **Cây = nhiều `<svg>` xếp chồng** cùng viewBox. Ánh ấm và viền vàng lan từ trên xuống bằng 2 lớp `translateY` ngược chiều (chạy trên compositor), không dùng mask động.
- **Mặt tuyết S02 tách thành component `SnowGround`** để S03 dùng chung (S02 không đổi hình).
- `fx.snowFall` (vụn tuyết rơi khỏi cành) và chuông `heart` (hợp âm nhỏ) được thêm vào hệ thống dùng chung.
- **Lệch so với DESIGN_SYSTEM §8.2**, đã cập nhật tài liệu: 7 tầng thay vì 6 để viền cây bớt giống tam giác; 40 + 6 bóng đèn.

### P5–P7
- **React Compiler lint** (`react-hooks/purity`, `refs`, `immutability`): chặn thời gian và ref trong hàm có thể chạy lúc render. Cách xử lý:
  - throttle và key dùng `event.timeStamp`;
  - mô phỏng tuyết trong cầu nằm trong class thuần;
  - handle của canvas dùng `useImperativeHandle`.
- **Âm thanh mới** (đều tổng hợp bằng Web Audio, không có file ngoài): `wishPop`, `wishDream`, `wishWarm`, `wishPin`, `wishMelt`, `wishesDone`, `paper` (tiếng giấy sột soạt), `letterDone`, `breath`. Tắt công tắc thì vẫn im lặng hoàn toàn.
- `fx.confetti` (hộp #1 ở S04) được thêm vào FX dùng chung.
- **Đèn cây đã sáng ở S04 và S07 vẽ bằng SVG tĩnh** (`LitBulbs`), "thở" bằng opacity của lớp bọc. Không chạy canvas đèn của S03.
- **Sao băng là phần tử DOM** (`ShootingStar`, chỉ animate transform và opacity), không thêm canvas toàn màn hình.
- **Mặt trăng tắt ở S04, S06, S07** (`SceneDirector`), vì nó lộ ra dưới cây hoặc sát quả cầu.
- **Xem lại:** `SceneStage` không tắt nhạc khi quay về S01 lần thứ 2 trở đi, chỉ hạ xuống lớp giai điệu 0.3. Công tắc S01 đọc trạng thái thật của `AudioEngine`.

### Điều chỉnh thị giác S02 sau khi xem ảnh chụp thật (đã ghi vào `ANIMATION_SPEC.md` §6.1)
- **Nắp hộp:** đổi tư thế cuối thành nằm trên tuyết phía trước bên phải. Tư thế theo spec cũ cắt chéo ngang mặt trước hộp.
- **Tia sáng:** đổi từ xoay 360° sang đung đưa ±7°. Cột sáng và spotlight có mép mềm thay vì `clip-path` cạnh cứng.
- **Mặt tuyết:** nâng lên để hộp đứng trên tuyết, thêm 2 gờ tuyết tạo chiều sâu, thêm vũng sáng sáng dần khi hộp mở.

## 5. Lỗi đã gặp và cách sửa
| Lỗi | Sửa |
|---|---|
| TS: `w.AudioContext` không có trên `Window` | Kiểm tra `typeof AudioContext` |
| Kiểu `ease` của Motion (tuple readonly) | Khai báo `Bezier` dạng tuple có thể thay đổi |
| ESLint `react-hooks/immutability` (sửa object cue trong ref) | Tách thành class `CueRunner` |
| Header `Permissions-Policy` có `interest-cohort` gây cảnh báo console | Bỏ `interest-cohort` |
| S01: công tắc nhạc bị dải letterbox che | Khoảng đệm đáy = `max(7svh + 10px, safe-area + 16px)` |
| S01: bokeh đỏ/vàng thành vệt nâu đục trên nền xanh | Bảng màu bokeh chủ yếu kem/trắng |
| S01 desktop: "Christmas" bị ngắt thành "Christma / s" | `BlurRise` gom ký tự theo từ (`whitespace-nowrap`) |
| S01 desktop: mép trên phong cảnh thành vệt ngang cứng | Mask gradient mờ dần ở mép trên |
| S02: khung chữ nhật mờ sau chữ viết tay (mask cắt vầng sáng chữ) | Nới hộp `.hw-line` (padding + margin âm), dùng flex-col để margin không bị gộp |
| S02: cả màn hình ngả xám bạc lúc mở hộp | Ánh lóe tỏa tròn từ miệng hộp; cột sáng màu vàng ấm bão hòa hơn |
| S02: dải ngang tối ở mép dưới spotlight | Spotlight bằng conic-gradient mép mềm, kéo dài xuống dưới mặt tuyết |
| S02 desktop: mặt tuyết không phủ hết bề ngang | Chiều rộng `max(320%, 160vw)` |
| S03 bản đầu: tuyết trên cành thành sọc trắng dài; viền vàng chạy dọc mọi cành làm cây ngả màu ô-liu khi sáng; đèn quá nhỏ; mỗi tầng có cạnh chéo thẳng như tam giác | Tuyết ngắn và ít hơn; viền chỉ còn đoạn ngắn gần ngọn; thêm lớp ánh loang của đèn; chùm cành cong "vai"; 7 tầng |
| S03 320×568: nút "Đi tiếp nào" che gốc cây và hộp quà | Gốc cây ở `min(86svh, 100svh − 112px)`, bề rộng cây thu theo chiều cao màn hình |
| S03: nút "Đi tiếp nào" còn nhận Tab/Enter khi chưa hiện | `disabled` cho tới khi nút hiện |
| S04: khoảng trống lớn giữa cây và hộp | Hạ vị trí thẻ quà (hệ số 0.58), tăng cỡ hộp |
| S04: mặt trăng lộ ra dưới cây | `moon: 0` ở S04 |
| S04: khoen thẻ quà trông như mặt đồng hồ (đầu dây lọt vào lỗ) | Dây dừng 5px trên tâm lỗ, có vòng dây vắt qua mép trên |
| S04: hộp #2 mở trông lạ | Cánh bên nằm phẳng, mặt sau mỏng hơn, họa tiết bên trong nhẹ hơn, gradient ấm |
| S04: lời chúc cuối bị thu về bộ sưu tập trước khi kịp đọc | Thời gian chờ riêng cho từng hộp (4.3s / 6.2s / 6.6s) |
| S05: Playwright không bấm được vì phong bì đung đưa | Test dùng `force: true` (không đổi code) |
| S05: thớ giấy trông như vết xước | Sợi ngắn và mờ hơn |
| S05: lúc rời cảnh còn một khối chữ nhật xám mờ dần | Thư mờ nhanh hơn (0.45s, từ 620ms) |
| S05 320×568: con tem che chữ ký khi tự cuộn | Chừa thêm 78px ở đáy khi cuộn |
| S05: chữ "đẹp!" rơi xuống một dòng riêng | `text-balance`, cỡ 1.2em |
| S05: nếp gấp 3D quá gắt | `transformPerspective` 1100 → 1700 |
| S06: nút "Em đã ước xong rồi" vẫn hiện sau khi bấm (cú chạm lan lên nền, nền lại bật nút) | Nền bỏ qua cú chạm bắt đầu từ một nút |
| S06/S07: mặt trăng nằm sát quả cầu | `moon: 0` ở S06, S07 |
| S07: Đốm Sáng nằm cạnh chữ "2026" thay vì trong quả cầu (quả cầu chỉ render sau lần đo đầu nên mỏ neo chưa được đăng ký) | Luôn render quả cầu, chỉ ẩn bằng `visibility` cho tới khi đo xong |
| S07 320×568: "Merry Christmas" chạm nút HUD | Cỡ chữ `clamp(1.85rem, 8.5vw, 4rem)` |
| Mở lại: công tắc S01 hiện "tắt" dù nhạc vẫn đang phát | Công tắc phản ánh trạng thái thật; gạt tắt thì tắt ngay |

### Scene 00 (P11)
- **Lời nhắn khi chạm hộp xuất hiện lệch phải rồi trượt về giữa.** Nguyên nhân: khung lời nhắn là hàng Flexbox; khi chạm lần nữa, câu cũ (đang mờ đi) và câu mới cùng nằm trên hàng nên xếp cạnh nhau. Sửa: khung Grid một ô, mọi câu chồng trong cùng ô, rộng 100%, căn giữa; `mode="wait"`; câu dài nhất ở 320 px giữ một dòng.
- **Tải lại giữa hành trình rồi qua màn đếm ngược thì nhảy thẳng về cảnh cũ.** Sửa: `ExperienceProvider` chờ cổng quyết định; nếu màn đếm ngược đã hiện thì luôn bắt đầu từ S01.
- **Đốm Sáng không hiện ở Scene 00.** Mỏ neo nằm trong khối chỉ render sau khi đo kích thước (giống lỗi S07 ở P7). Sửa: khung luôn render, ẩn bằng `visibility` tới khi đo xong.

## 6. Kết quả kiểm thử thực tế

> **Phân biệt rõ:** mọi kết quả dưới đây chạy bằng **Chrome headless trên Windows, giả lập kích thước màn hình và cảm ứng** (Playwright). **Chưa thử trên iPhone thật, chưa thử Safari, chưa thử trong Messenger/Zalo.** Các mục "trên thiết bị thật" ở mục 7 vẫn đang chờ.

### 6.P10 Kiểm tra production cuối cùng (22/12/2026)
| Hạng mục | Kết quả |
|---|---|
| `typecheck` / `lint` / `build` | ✅ sạch; `/`, `/robots.txt`, `/icon.svg` đều static |
| Trọn 7 cảnh + mở lại, ở 320×568, 375×667, 390×844, 393×852, 430×932, 1440×900, 390 reduced-motion (`next start`) | ✅ console 0 lỗi; tràn ngang 0 ở cả 8 mốc kiểm tra mỗi cấu hình |
| Nhịp | Thư ~12,2–12,5s (reduced 7,1s); nút S06 ~3,0s; nút "Mở lại" ~7,1s |
| Riêng tư | ✅ header `X-Robots-Tag` + `Referrer-Policy: no-referrer`; `robots.txt` `Disallow: /`; meta `noindex, nofollow` |
| Repo | ✅ không có file bí mật hay `.env`; `.gitignore` loại `node_modules`, `.next`, `.vercel` |

### 6.P8 Sau đánh bóng (22/12/2026)
| Hạng mục | Kết quả |
|---|---|
| `typecheck` / `lint` / `build` | ✅ sạch |
| Trọn 7 cảnh ở 320×568, 375×667, 390×844, 393×852, 430×932, 1440×900, 390 reduced-motion | ✅ console 0 lỗi; tràn ngang 0 ở mọi cảnh |
| Mở lại món quà | ✅ về S01, `sessionStorage` chỉ có khóa cảnh |
| Âm thanh | ✅ 1 `AudioContext`; HUD tắt/bật → suspended/running; công tắc sau khi mở lại đúng trạng thái. Chưa nghe bằng tai |
| FPS (CPU 4×, P7 và P8 đo xen kẽ 4 cặp) | ✅ không suy giảm đáng kể. Chi tiết: `VISUAL_POLISH_REPORT.md` §4.3 |
| Canvas tuyết trong quả cầu | 2162² → 618² ở 390 |

### 6.0 P5–P7 và trọn hành trình (22/12/2026)
| Hạng mục | Kết quả |
|---|---|
| `npm run typecheck` / `npm run lint` / `npm run build` | ✅ sạch; `/` vẫn là static |
| S04 ở 390×844, 375×667, 320×568, 1440×900, 390 reduced-motion | ✅ tràn ngang 0; nút đi tiếp hiện; console 0 lỗi; chạm liên tục và mở theo thứ tự bất kỳ không lỗi |
| S05 ở 4 viewport + reduced-motion | ✅ tràn ngang 0; console 0 lỗi; cuộn trong thư hoạt động ở 320 và 375. Thời gian từ lúc mở thư tới nút "Em đọc xong rồi": 390 ~11.5s · 320 ~14.4s · 375 ~12.8s · 1440 ~12.3s · reduced ~6.6s |
| S06 → S07 ở 4 viewport + reduced-motion | ✅ tràn ngang 0; console 0 lỗi; lắc quả cầu 4 lần liên tiếp không lỗi; "Mở lại món quà" về đúng S01 |
| **Trọn hành trình S01 → S07 → Mở lại → S02** trên bản production, có bật âm thanh (5 cấu hình) | ✅ cả 5 đi hết. Mất ~74s nếu bấm ngay khi nút hiện (reduced-motion ~50s). Tràn ngang 0 ở mọi cảnh. Console 0 lỗi. **0 request ra ngoài** |
| Âm thanh liên tục | ✅ suốt hành trình chỉ có **1 `AudioContext`**, vẫn `running` sau khi mở lại; công tắc S01 hiện "bật"; gạt tắt → `suspended` (im lặng); gạt bật lại → `running`, vẫn 1 context |
| Lưu trữ | ✅ `sessionStorage` chỉ có `alcfy:scene`; `localStorage` trống; không cookie |
| Header production | ✅ `X-Robots-Tag: noindex, nofollow, …`; `robots.txt` Disallow `/`; meta robots noindex |
| Chữ hiển thị | ✅ mọi chữ của S04–S07 đọc từ `gift.config.ts`; không còn chữ "(tạm)"/placeholder; không emoji; không `console.log` |
| FPS S06/S07 (production, 390×844, DPR 2) | CPU bình thường: ~60fps ở mọi đoạn; cú kéo máy quay ra ~57fps (1 khung chậm lúc bắt đầu). **Giả lập CPU chậm 4×** (đã xác nhận có tác dụng: vòng lặp thử chậm từ 31ms lên 142ms): S06 ~60fps; sao băng ~60fps; kéo máy quay ra **~54fps, 3 khung >34ms**; S07 lúc chờ ~60fps; lắc ~59fps |
| Ảnh chụp | `docs/screenshots/p5/`, `p6/`, `p7/`, và `journey/` (ảnh S04–S07 + sau khi mở lại, chụp trong lúc đi trọn hành trình ở 5 cấu hình) |

**Ghi chú hiệu năng cho P9:**
- Ở P4, khi giả lập CPU chậm, cây đã sáng ở S03 chỉ đạt ~25–35fps. Phần tốn nhất là 2 canvas tuyết toàn màn hình.
- S06/S07 nhẹ hơn: tuyết trong cầu tự ngủ, đèn là SVG tĩnh, sao băng là DOM.
- Cú kéo máy quay ra ở S07 phải vẽ lại một lớp SVG lớn ở tỷ lệ cao; trên Safari có thể giật ở khung đầu.
- Tất cả **cần đo trên iPhone thật**: Chrome headless vẽ bằng CPU nên con số không đại diện cho iPhone.


### 6.1 P4 — Scene 03 (21/12/2026)
Công cụ như mục dưới (Chrome headless trên Windows). **Chưa thử trên iPhone thật hay Safari.**

| Hạng mục | Kết quả |
|---|---|
| typecheck / lint / build | ✅ sạch |
| Cây trước / trong / sau khi thắp ở 390×844, 375×667, 320×568, 1440×900 | ✅ ảnh trong `docs/screenshots/p4/`; tràn ngang = 0; console 0 lỗi |
| Luồng production S01 → S02 → S03 → thắp → S04 (5 cấu hình, gồm reduced-motion) | ✅ tới S04; 0 lỗi console; 0 request ra ngoài |
| Đốm Sáng từ S02 bay tới đỉnh cây | ✅ dừng cách tâm ngôi sao ~3px (trong biên độ trôi nhẹ) |
| Chạm thân cây (rung), chạm lần 2 khi đang thắp (hoàn tất nhanh), chạm quả châu, quả châu tim | ✅ không lỗi; nút "Đi tiếp nào" hiện sau khi tua nhanh |
| FPS khi cây đã sáng | Ở tốc độ CPU bình thường: ~60fps. Giả lập CPU chậm 4×: ~25–35fps, số đo dao động nhiều giữa các lần chạy. Ẩn lần lượt từng lớp cho thấy phần tốn nhất là các canvas tuyết toàn màn hình (từ P1), không phải đèn cây. Chrome headless vẽ bằng CPU nên con số này **không đại diện cho iPhone** (vẽ bằng GPU). Khi máy thật chậm, FrameBudget sẽ tự hạ xuống tier lite. **Cần đo trên iPhone thật.** |

### 6.2 P0–P3
Công cụ: Playwright điều khiển **Google Chrome trên Windows (headless)**, giả lập mobile (touch, DPR 2). **Chưa thử trên iPhone thật và chưa thử Safari.** Chưa nghe thử âm thanh bằng tai, chỉ xác nhận trạng thái engine.

| Hạng mục | Kết quả |
|---|---|
| `npm run typecheck` | ✅ sạch |
| `npm run lint` | ✅ sạch |
| `npm run build` | ✅ thành công; `/`, `/robots.txt`, `/icon.svg` là static |
| Viewport 390×844, 375×667, 320×568, 1440×900: S01 → S02 → mở quà → S03 | ✅ cả 4 đi hết luồng; tràn ngang = 0 |
| Console (dev và production) | ✅ 0 error, 0 warning. Riêng bản dev với reduced-motion có cảnh báo "Reduced Motion enabled" của thư viện Motion, chỉ có ở dev; bản production không có |
| Request ra ngoài khi chạy (production) | ✅ không có, mọi request đều về localhost |
| Header production | ✅ `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy` · `robots.txt` Disallow `/` · meta robots noindex |
| Công tắc nhạc mặc định | ✅ `aria-checked="false"`; đi hết luồng khi tắt → **0 `AudioContext` được tạo** |
| Bật công tắc rồi bấm CTA | ✅ HUD chuyển sang trạng thái đang phát (engine chạy, không lỗi) |
| Chạm nền ở S01 → hiện hết | ✅ ~0.9s |
| Chạm hộp lần 2 → tua nhanh | ✅ từ lúc mở tới S03 ~1.8s, Đốm Sáng vẫn nổi lên |
| Tải lại trang | ✅ giữ đúng cảnh; `sessionStorage` chỉ có `alcfy:scene`; `localStorage` trống |
| `prefers-reduced-motion: reduce` | ✅ đi hết luồng, mở hộp bằng mờ dần, không lỗi |
| Mở bằng IP LAN (`http://<IP>:3000`) | ✅ trên chính máy tính (chưa đi qua tường lửa tới điện thoại) |

Ảnh chụp lưu tạm ở thư mục scratchpad của phiên làm việc, không nằm trong dự án.

## 7. Cần chủ dự án xác nhận / tự kiểm tra

### P8 — nghiệm thu đánh bóng (hiện tại)
1. **Xem trên iPhone thật:**
   - tờ thư trong phòng tối (độ sáng giấy hiện 49,7%, vẫn trên mục tiêu ~35%);
   - tấm thư gấp có mực thấm ngược;
   - cú kéo máy quay S07.
2. **Duyệt nhịp mới:**
   - thư khoảng 12s;
   - nút S06 ở 3s;
   - nút S03 hiện sau lời nhắn (~5,9s);
   - Đốm Sáng ở miệng hộp S02 thêm 0.35s.
3. **Duyệt hình mới:**
   - lòng hộp và nắp S02;
   - bộ sưu tập thẻ S04;
   - hộp #2 S04;
   - chữ kết S07;
   - gợi ý in thường nghiêng thay cho caption in hoa.
4. **Quyết định:** có sửa cây thông không (M2, M7).

### P7 — nghiệm thu chung P5, P6, P7 (đã cho làm tiếp P8)
1. **Đi trọn hành trình trên iPhone thật** (Safari, và nếu có thể thì trong Messenger/Zalo), có bật nhạc.
2. **S04:** ba hộp có vừa ý không (dáng, màu, cách mở riêng của từng hộp); thẻ quà có dễ đọc không.
3. **S05:** thời gian đọc thư (~11–14s nếu để tự chạy; chạm vào thư thì hiện hết ngay); cỡ chữ thân thư; con dấu và nếp gấp.
4. **S06:** khoảnh khắc tĩnh lặng có đủ lâu không (nút hiện ở 4s; chạm màn hình thì sớm hơn); sao băng có đủ rõ không.
5. **S07:** cú kéo máy quay ra có mượt trên iPhone không; quả cầu (thủy tinh, đế gỗ) có đủ sang không; ở màn hình nhỏ quả cầu khá nhỏ (163px ở 320×568) vì phải nhường chỗ cho lời kết.
6. **Nghe thử:** chuông khi mở từng hộp, tiếng giấy, nốt khi lắc quả cầu, sao băng; nhạc nhỏ lại ở S06 rồi đầy lên ở S07.

### P4 (đã duyệt, để tham khảo)
1. **Duyệt thẩm mỹ cây thông** trên iPhone thật: dáng cây, màu lá dưới ánh trăng, độ sáng sau khi thắp (đã cố ý giữ tiết chế, không phủ glow), tốc độ dòng sáng chảy (1.9s).
2. Độ mượt khi thắp và khi đèn "thở" trên iPhone (xem ghi chú FPS ở mục 6.1).
3. Có muốn giữ tia sáng mảnh xoay chậm quanh ngôi sao không?

### P3 (đã duyệt, các mục cũ để tham khảo)
1. **Xem S01 và S02 trên iPhone thật** (Safari, và nếu có thể thì mở link trong Messenger/Zalo). Đặc biệt chú ý: độ mượt khi mở hộp, độ lớn chữ, vị trí nút so với thanh Home.
2. **Nghe thử hộp nhạc và tiếng chuông** (bật công tắc "Kèm một chút nhạc nhẹ"): âm lượng, độ ngân, tốc độ có vừa ý không. Nên thử cả khi gạt nút im lặng của iPhone.
3. **Thời lượng khoảnh khắc món quà:** hiện Đốm Sáng nổi lên ở 2.0s và bay đi ở 3.25s (dài hơn storyboard 0.65s để kịp nhìn). Có muốn giữ lâu hơn không?
4. **Spotlight ở S02 lúc chờ** đang rất nhẹ (gần như chỉ cảm nhận được). Có muốn rõ hơn không?
