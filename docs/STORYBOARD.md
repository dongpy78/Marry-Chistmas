# Storyboard — 7 phân cảnh (v2)

> **Trạng thái:** v2, đã được chủ dự án duyệt ngày 21/12/2026.
> **Thay đổi chính so với v1:**
> 1. Cả 7 cảnh được nối bằng **Đốm Sáng** và **một máy quay liên tục** (đẩy vào, lia lên, lia xuống, đổi tiêu cự, kéo ra), không còn kiểu "hết cảnh này sang cảnh khác".
> 2. **S02:** mở quà có 3 nhịp (cởi nơ → khe nắp rò sáng → nắp nhấc), nắp hộp rơi xuống tuyết thay vì bay mất. Bỏ màn hình trắng lóa.
> 3. **S03:** chạm Đốm Sáng để nó hóa thành ngôi sao; ánh sáng chảy xuống theo dây đèn xoắn ốc.
> 4. **S04:** lời chúc hiện trên **thẻ quà treo dây** đung đưa, thay cho thẻ hình chữ nhật.
> 5. **S05:** **con dấu trái tim không vỡ** (tim vỡ mang nghĩa xấu) mà được nhấc ra nguyên vẹn; thư **gấp ba** rồi mở ra; chữ ký "Anh".
> 6. **S06:** vòng sáng "nhịp thở" giúp người nhận dừng lại; Đốm Sáng mang điều ước lên trời thành sao băng.
> 7. **S07:** cú **kéo máy quay ra** để lộ toàn bộ hành trình nằm trong một quả cầu tuyết; người nhận có thể chạm để lắc.
> 8. Câu dẫn đường được viết lại theo yêu cầu: tự nhiên, dễ thương, không tạo áp lực.

Quy ước: **[cfg: key]** = lấy từ `gift.config.ts`. Bố cục vẽ cho màn hình 390×844.

---

## 0. Bảng câu chữ cuối cùng

| Key | Nội dung | Nguồn |
|---|---|---|
| `meta.title` | A Little Christmas for You | brief |
| `intro.title` | Merry Christmas | brief |
| `intro.lines[0]` | Giữa rất nhiều điều đặc biệt của mùa Giáng sinh... | brief |
| `intro.lines[1]` | Anh có một món quà nhỏ dành riêng cho em. | brief |
| `intro.cta` | Khám phá món quà | brief |
| `intro.soundOptIn` | Kèm một chút nhạc nhẹ | mới |
| `gift.greeting` | Người đẹp ơi! | brief |
| `gift.line` | Có một món quà đang chờ em nè. | brief |
| `gift.hint` | Chạm để mở nhé! | brief |
| `tree.prompt` | Thắp sáng cây thông giúp anh nhé? | mới |
| `tree.hint` | chạm vào ngôi sao | mới |
| `tree.message` | Giáng sinh năm nay, chúc em luôn rạng rỡ như những ánh đèn này. | brief |
| `tree.next` | Đi tiếp nào | mới |
| `wishes.title` | Dưới gốc cây có ba món quà nhỏ | mới |
| `wishes.hint` | mở từng món một nhé | mới |
| `wishes.items[0..2]` | (3 lời chúc nguyên văn từ brief) | brief |
| `wishes.next` | Còn một điều nữa... | mới |
| `letter.hint` | Và một lá thư nhỏ anh viết cho em | mới |
| `letter.envelopeLabel` | Gửi em | mới |
| `letter.paragraphs` | (nguyên văn từ brief) | brief |
| `letter.signature` | Anh | chủ dự án |
| `letter.next` | Em đọc xong rồi | mới |
| `wish.prompt` | Nhắm mắt lại một chút và ước một điều nhé! | brief |
| `wish.cta` | Em đã ước xong rồi | brief |
| `wish.after` | Ngôi sao đã mang điều ước của em đi rồi. | mới |
| `finale.title` + `year` | Merry Christmas · 2026 | brief |
| `finale.dedication` | To someone special. | brief |
| `finale.message` | Hy vọng mùa Giáng sinh này sẽ mang đến cho em thật nhiều niềm vui. | brief |
| `finale.credit` | Made with a little magic and a lot of care. | brief |
| `finale.globeHint` | chạm để lắc quả cầu | mới |
| `finale.replay` | Mở lại món quà | mới |

Nguyên tắc cho các câu mới: câu hỏi nhẹ thay cho mệnh lệnh ("giúp anh nhé?"); để người nhận *tham gia* chứ không bị *dẫn*; không tỏ tình, không dùng từ ngữ nặng cảm xúc; "Em đọc xong rồi" và "Em đã ước xong rồi" cố ý dùng cùng một giọng, như thể người nhận đang trả lời người gửi.

---

## 1. Máy quay và Đốm Sáng xuyên suốt

```
S01 ──đẩy vào──▶ S02 ──lia lên theo Đốm Sáng──▶ S03 ──lia xuống──▶ S04
                                                                    │
S07 ◀──kéo ra── S06 ◀────lia lên trời──── S05 ◀──đổi tiêu cự────────┘
 │
 └── Mở lại: mờ về đêm, dải letterbox quay lại ──▶ S01
```

- Nền trời (`SkyBackdrop`) **không bao giờ unmount**. Nó di chuyển theo "camera" với các hệ số parallax khác nhau, nên khi nội dung đổi cảnh, không gian vẫn liên tục.
- Đốm Sáng nằm trên lớp riêng, **không biến mất giữa các cảnh** (trừ S04→S05 khi nó "đi vào" con dấu). Mắt người nhận bám theo nó qua mỗi lần chuyển.

---

## Scene 01 — The Beginning

**Cảm xúc:** tò mò. "Một bộ phim nhỏ đang bắt đầu."
**Color script:** lạnh 80 / ấm 20.

```
┌──────────────────────┐
│▓▓▓▓▓▓ letterbox ▓▓▓▓▓│
│                      │
│ Merry                │  hero, Cormorant italic, gold, CĂN TRÁI
│   Christmas          │  (lệch dòng kiểu poster)
│                      │
│ Giữa rất nhiều điều  │  lead, cream-dim, căn trái
│ đặc biệt của mùa     │
│ Giáng sinh...        │
│                      │
│ Anh có một món quà   │  lead, cream
│ nhỏ dành riêng       │
│ cho em.        /\ •  │  cây thông xa lệch phải,
│               /  \   │  có MỘT đốm sáng
│  [✦ Khám phá món quà]│
│  ≋ Kèm một chút nhạc │  công tắc nhỏ
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
└──────────────────────┘
```

| t | Sự kiện |
|---|---|
| 0.0 | Màn hình đen night-deep, có 2 dải letterbox |
| 0.4 | Caption `A LITTLE CHRISTMAS FOR YOU` (in hoa, giãn chữ) hiện giữa màn hình, giữ 1.4s, rồi tan |
| 1.6 | Trời trăng sáng dần (2s). Tuyết rơi thưa. Cây thông xa hiện từ nhòe sang nét |
| 2.4 | **Một bóng đèn trên cây xa bật sáng**: Đốm Sáng xuất hiện, nhấp nháy 2 lần rồi sáng đều |
| 2.8 | "Merry" rồi "Christmas" hiện từng ký tự (blur + y, stagger 50ms). Đây là cảnh duy nhất dùng blur-in |
| 4.0 | Dòng 1 |
| 5.0 | Dòng 2 |
| 5.8 | Nút và công tắc nhạc hiện |

Chạm vào màn hình trước 5.8s: toàn bộ chữ và nút hiện ngay.

**Âm thanh:** chưa phát gì. Công tắc "Kèm một chút nhạc nhẹ" **mặc định tắt** (chủ dự án chốt 21/12). Người nhận tự gạt bật rồi bấm nút chính thì nhạc mới phát. Nếu không bật, cả trải nghiệm im lặng; nút ở góc vẫn cho bật sau.

**Chuyển → S02 (đẩy vào, 1.4s):** dải letterbox rút đi ("phim bắt đầu"). Chữ trôi lên và mờ. Camera đẩy về phía Đốm Sáng trên cây xa (nền scale 1→1.6, origin tại đốm sáng). Đốm Sáng lớn dần và trôi về giữa-dưới, nơi hộp quà sẽ xuất hiện. Nhạc hộp nhạc bắt đầu (fade-in 2.5s).

---

## Scene 02 — The Secret Gift

**Cảm xúc:** háo hức. "Mình muốn chạm vào nó."
**Color script:** lạnh 60 / ấm 40.

```
┌──────────────────────┐
│ 02 ⁄ 07           ≋  │
│ Người đẹp ơi!        │  title, Dancing Script, gold, căn trái
│ Có một món quà đang  │  body
│ chờ em nè.           │
│        ░ spotlight ░ │
│         ╭──✿──╮      │  hộp quà, góc 3/4
│         │  ║  │      │  khe nắp rò sáng
│         │══╬══│      │
│         ╰──╨──╯      │
│       ‿‿ bóng ‿‿     │  bóng tiếp xúc + ánh hắt trên tuyết
│                      │
│   ◌ Chạm để mở nhé!  │
└──────────────────────┘
```

**Vào cảnh:** Đốm Sáng hạ xuống và **chui vào khe nắp hộp**. Ngay lúc đó khe nắp ửng sáng một lần, như hộp vừa "nuốt" ánh sáng. Hộp quà hiện ra cùng spotlight.

**Chờ (idle):**
- Hộp "thở" rất nhẹ (scale 1↔1.012, 4s). **Không bồng bềnh** vì hộp đặt trên tuyết.
- Khe nắp phát sáng theo nhịp 4s (opacity 0.3↔0.7).
- Vệt satin chạy qua ruy băng mỗi 5s.
- Mỗi 3s có 1 hạt sáng rò lên từ khe nắp.
- Desktop: hộp nghiêng ±4° theo con trỏ.

**Mở quà (3.6s, chạm lần nữa thì tua nhanh):**
| t | Nhịp | Sự kiện |
|---|---|---|
| 0.00 | **Kỳ vọng** | Hộp nén nhẹ (scaleY 0.96) rồi bật lại. Khe nắp sáng mạnh. Chuông (nốt 1) |
| 0.20 | **Cởi nơ** | Nút thắt lỏng ra; hai vòng nơ xẹp và trượt sang hai bên; ruy băng trên nắp tuột xuống hai cạnh hộp, mờ dần |
| 0.90 | **Rò sáng** | Khe nắp thành một đường sáng chói; 4–5 tia sáng mảnh xòe lên từ khe (god rays). Camera đẩy nhẹ (scale 1→1.06) |
| 1.30 | **Mở nắp** | Nắp nhấc lên 50px, nghiêng ra sau 14°, rồi trượt xuống bên phải và **nằm nghiêng trên tuyết** cạnh hộp (có bóng). Chuông (nốt 2) |
| 1.40 | **Ánh sáng** | Từ lòng hộp, một cột sáng vàng mở rộng (scaleY 0→1) cùng tia sáng xoay chậm. 60–100 hạt lấp lánh **bay lên chậm** như tàn lửa, không nổ tung |
| 2.00 | **Món quà** | Đốm Sáng nổi lên từ lòng hộp, dừng ngang tầm mắt 0.6s và "đập" sáng một lần. **Đây chính là món quà.** Chuông (nốt 3, hợp âm) |
| 2.60 | **Theo dấu** | Đốm Sáng bay vòng lên phía trên khỏi khung hình. Camera lia lên theo |

Chữ phía trên mờ đi ngay khi chạm. Lớp sáng toàn màn hình tối đa 0.3.

**Chuyển → S03 (lia lên, 1.2s):** nội dung S02 trượt xuống, bầu trời trượt theo với parallax. Cây thông lớn đi vào từ trên xuống. Đốm Sáng dừng ở vị trí đỉnh cây.

---

## Scene 03 — The Christmas Tree

**Cảm xúc:** kỳ diệu. "Mình vừa tạo ra phép màu."
**Color script:** lạnh 75/ấm 25, chuyển sang lạnh 35/ấm 65.

```
┌──────────────────────┐
│ 03 ⁄ 07           ≋  │
│  Thắp sáng cây thông │  lead, Cormorant italic
│     giúp anh nhé?    │
│          •  ◌        │  Đốm Sáng + ripple
│          ✧           │  sao thủy tinh tối
│         ╱╲           │
│       ╱╲╱╲╱╲         │  cây thanh, các chùm cành rủ
│     ╱╲ ~~ ●╱╲        │  dây đèn xoắn ốc (đang tắt)
│   ╱╲● ~~~  ♥ ╱╲      │
│  ╱╲~~ ● ~~~ ● ╱╲     │
│        ▐▌  ▢▢▢       │  3 hộp nhỏ dưới gốc
│ ▁▁▁▁▁ tuyết ▁▁▁▁▁▁   │
│   chạm vào ngôi sao  │  caption
└──────────────────────┘
```

**Trạng thái trước khi thắp:** cây dưới ánh trăng, mép lá viền `--c-moon`. Bóng đèn chỉ là chấm thủy tinh tối. Quả châu phản chiếu ánh trăng mờ. Đốm Sáng lơ lửng trên đỉnh, trôi nhẹ ±4px.

**Chạm vào Đốm Sáng hoặc ngôi sao (3.2s):**
| t | Sự kiện |
|---|---|
| 0.0 | Đốm Sáng "gật" (scale 1.3 → 0.9) rồi hạ vào tâm ngôi sao |
| 0.25 | **Sao bừng sáng:** 8 tia duỗi ra từ tâm, quầng sáng lan, tia mảnh xoay chậm. Chuông |
| 0.5 | **Dòng ánh sáng chảy xuống** dây đèn xoắn ốc: một "đầu sáng" chạy dọc dây, bóng đèn phía sau nó bật lần lượt (từng bóng nảy scale 0.6→1.25→1). Đoạn dây phía sau cây sáng mờ hơn |
| 0.5→2.4 | Quả châu bừng sáng khi "đầu sáng" đi qua gần (highlight tăng). Viền lá đổi từ trăng sang gold. Mặt tuyết dưới gốc hắt ánh vàng lan rộng |
| 2.0 | Bokeh vàng nổi lên ở hậu cảnh. Tuyết dày hơn và bắt ánh vàng. Nhạc thêm lớp hòa âm |
| 2.6 | Đèn chuyển sang chế độ "sống": **sóng sáng chảy chậm từ trên xuống** dọc dây đèn (không nhấp nháy ngẫu nhiên) |
| 2.8 | Câu hỏi phía trên mờ đi. Lời nhắn hiện bằng hiệu ứng viết tay ở chính vị trí đó |
| 4.6 | Nút "Đi tiếp nào" |

**Tương tác phụ:**
- Chạm vào thân cây trước khi thắp: cây rung khẽ, rơi vài hạt tuyết, ripple ở ngôi sao mạnh hơn.
- Sau khi thắp: chạm vào quả châu thì nó đung đưa quanh móc treo và kêu "ting" theo cao độ trong gam nhạc. **Quả châu trái tim** kêu một hợp âm nhỏ và tỏa vài hạt sáng; đây là bất ngờ dành cho người tò mò, không có gợi ý nào chỉ tới nó.

**Chuyển → S04 (lia xuống, 1.2s):** máy quay lia xuống gốc cây. Phần dưới cây vẫn nằm ở mép trên khung, đèn vẫn sáng. Ba hộp nhỏ dưới gốc lớn dần lên thành 3 món quà của S04 (layout morph, chung vị trí).

---

## Scene 04 — Little Wishes

**Cảm xúc:** vui, dễ thương, mỗi lần mở là một bất ngờ khác.
**Color script:** lạnh 35 / ấm 65.

```
┌──────────────────────┐
│~~●~~ chân cây ~~●~~~ │  cành dưới cùng, đèn sáng
│          │           │  sợi dây treo thẻ quà
│     ┌────┴────┐      │
│     │ ✧ Chúc  │      │  THẺ QUÀ kraft, đung đưa
│     │ mọi điều│      │
│     │ em mong │      │
│     └─────────┘      │
│ Dưới gốc cây có ba   │  (tiêu đề hiện khi chưa mở hộp nào)
│ món quà nhỏ          │
│   ┌─┐  ┌────┐  ╭─╮   │  3 hộp: cao-đỏ / rộng-xanh / tròn-kem
│   │ │  │    │  │ │   │
│ ▁▁└─┘▁▁└────┘▁▁╰─╯▁▁ │
│      ●  ○  ○         │  đếm: chấm gold nhỏ
└──────────────────────┘
```
Ở 320px, 3 hộp vẫn nằm trên một hàng (mỗi hộp khoảng 25vw). Thẻ quà rộng `min(72vw, 300px)`.

**Tương tác:** mở theo thứ tự tùy ý. Thẻ quà **treo từ cành dưới cùng của cây** (sợi dây chạy lên ra khỏi khung). Mở hộp mới thì thẻ cũ bị kéo lên ra khỏi khung, thẻ mới thả xuống và đung đưa rồi dừng.

| # | Lời chúc | Cách hộp mở | Animation riêng | Tính cách |
|---|---|---|---|---|
| 1 | Vui vẻ, cười nhiều | Nắp **bật tung** lên rồi rơi lại lệch | 24 mảnh giấy kim tuyến nhỏ (gold, berry, cream) bung lên **chỉ trong phạm vi quanh hộp**, xoay lách tách. Thẻ thả xuống với lò xo nảy nhiều | Tinh nghịch |
| 2 | Điều mong muốn thành hiện thực | Ruy băng tự **tháo nút**, bốn mặt hộp mở ra như cánh hoa | Một ngôi sao nhỏ bay lên theo đường cong, vẽ vệt sáng, rồi **ghim vào góc thẻ**. Chữ trên thẻ sáng lên **lần lượt từng từ** | Mơ mộng |
| 3 | Mùa đông ấm áp, bình yên | Nắp tròn **xoay nhẹ** rồi nhấc lên chậm | Một bông tuyết lớn 6 cánh rơi xuống thật chậm, xoay, chạm vào thẻ và **tan thành ánh vàng ấm**. Thẻ được chiếu sáng từ phía sau. Tuyết toàn cảnh chậm lại 30% trong 3s | Dịu dàng |

- Hộp đã mở giữ nguyên trạng thái mở, bên trong có ánh sáng ấm. Chạm lại thì thẻ tương ứng được thả xuống lại.
- Chấm đếm sáng dần. Khi đủ 3: ba thẻ nhỏ **treo cạnh nhau** trên cành (như một bộ sưu tập), ba hộp cùng tỏa sáng một nhịp, chuông hợp âm. Sau đó nút "Còn một điều nữa..." xuất hiện.

**Chuyển → S05 (đổi tiêu cự, 1.3s):** toàn cảnh gốc cây mờ đi và lùi xa (scale 0.94, blur 6px ở tier full, giảm sáng). Đốm Sáng từ ngôi sao rơi xuống thành một vệt mảnh và lặn vào con dấu sáp của phong bì đang trượt lên từ dưới.

---

## Scene 05 — A Letter for You

**Cảm xúc:** xúc động, riêng tư, chậm. Đây là cảnh "nói thật lòng".
**Color script:** lạnh 20 / ấm 80 (ánh nến).

```
┌──────────────────────┐
│ 05 ⁄ 07           ≋  │
│   VÀ MỘT LÁ THƯ NHỎ  │  caption căn giữa
│  ANH VIẾT CHO EM     │
│ ╔════════════════╗   │
│ ║╲              ╱║   │  phong bì cream
│ ║  ╲   (♥)    ╱  ║   │  sáp tim, phát sáng khẽ
│ ║    ╲      ╱    ║   │
│ ║      Gửi em    ║   │  viết tay
│ ╚════════════════╝   │
│      ◌               │
└──────────────────────┘
```
Phong bì đặt nghiêng -3°, đung đưa rất nhẹ như đang nằm trên tay. Có bóng mềm bên dưới. Con dấu phát sáng chậm (nhịp 4s), vì Đốm Sáng đang ở bên trong.

**Mở thư (3.0s, chạm lần nữa thì tua nhanh):**
| t | Sự kiện |
|---|---|
| 0.0 | **Con dấu nhấc lên nguyên vẹn**: sáp hơi phồng lên (bóng đổ lớn ra), "bóc" khỏi giấy, bay lên nhẹ và dạt sang góc trên-phải, rồi đứng chờ. Tiếng "tách" sáp mềm |
| 0.4 | **Nắp lật lên** có độ cong giấy (rotateX 0→180°, giữa chừng hơi phồng). Lộ lớp lót pine có họa tiết bông tuyết vàng. Bóng của nắp quét qua thư |
| 1.0 | **Thư trượt lên** khỏi phong bì (thư đang gấp ba), hơi xoay +1.5° |
| 1.6 | Phong bì trượt xuống và mờ dần. Thư lên giữa màn hình |
| 1.8 | **Thư mở gấp:** nếp trên lật xuống, nếp dưới lật lên (rotateX), mỗi nếp 0.45s, có bóng nếp. Hai đường nếp mờ vẫn ở lại trên giấy |
| 2.7 | Con dấu sáp bay về và **dán vào góc dưới-phải của thư** như một con tem |
| 3.0 | Nội dung bắt đầu hiện |

**Hiện chữ viết tay:**
- Mỗi dòng hiện bằng mask quét từ trái sang (khoảng 55 ký tự/giây) cùng một "đầu ngòi" mực ánh vàng nhỏ. Giữa các đoạn nghỉ 450ms.
- Dòng mở đầu "Gửi người đẹp," hơi to hơn. Dòng "Merry Christmas, người đẹp!" màu berry.
- **Chữ ký "Anh"**: viết tay to hơn 1.3 lần, căn phải, kèm một nét gạch đuôi uốn lượn tự vẽ (stroke-dashoffset 0.8s).
- Chạm vào thư: hiện ngay toàn bộ phần còn lại.
- Thư dài hơn màn hình thì cuộn bên trong tờ giấy, tự cuộn theo dòng đang viết; người nhận cuộn tay thì dừng tự cuộn. Có viền mờ ở mép trên và dưới vùng cuộn.

Sau khi chữ ký hiện xong 1s: nút "Em đọc xong rồi" ở dưới tờ thư.

**Ảnh cá nhân:** `photos` đang rỗng nên không hiển thị gì. Khi có ảnh sau này: ảnh polaroid nghiêng 4°, kẹp ở góc trên-phải tờ thư bằng một chiếc kẹp gỗ nhỏ; hiện sau khi chữ ký hoàn tất.

**Chuyển → S06 (lia lên trời, 1.6s):** thư gấp lại (2 nếp), con dấu tách ra khỏi thư (Đốm Sáng thoát ra khỏi sáp) và bay thẳng lên. Thư hạ xuống, mờ dần. Máy quay ngước lên theo Đốm Sáng: trời đêm, ngân hà và trăng trượt vào. Đốm Sáng hạ vào quả cầu tuyết ở phía dưới.

---

## Scene 06 — Make a Wish

**Cảm xúc:** lắng lại, thiêng liêng nhẹ nhàng.
**Color script:** lạnh 70 / ấm 30.

```
┌──────────────────────┐
│ 06 ⁄ 07  ☾        ≋  │  trăng lưỡi liềm
│ ·  ✧ ░ngân hà░  ·  ✦ │
│   ·    ░░░░   ·      │
│                      │
│  Nhắm mắt lại một    │  lead, Cormorant italic
│  chút và ước một     │
│  điều nhé!           │
│                      │
│      (  ◯  )         │  vòng sáng "nhịp thở" quanh cầu
│      ( /•\ )         │  quả cầu tuyết, cây nhỏ, Đốm Sáng
│       ╘═══╛          │
│                      │
│ [✦ Em đã ước xong rồi]│
└──────────────────────┘
```

| t | Sự kiện |
|---|---|
| 0.0 | Câu dẫn hiện (fade, chậm 1.2s) |
| 1.0 | Quả cầu lắc nhẹ một lần, tuyết bên trong bay lên rồi lắng chậm |
| 1.5 | **Vòng sáng nhịp thở** quanh quả cầu: nở ra 4s, thu vào 4s (đúng nhịp thở chậm). Tuyết ngoài màn hình gần như dừng. Màn hình tối thêm 15%. Nhạc giảm còn 50% và chỉ còn giai điệu đơn |
| 4.0 | Nút hiện (chạm màn hình thì nút hiện sớm hơn, nhưng không trước 1.5s) |

**Khi bấm "Em đã ước xong rồi" (4.4s):**
| t | Sự kiện |
|---|---|
| 0.0 | Nút tan thành hạt sáng. Vòng nhịp thở nở ra lần cuối rồi tắt. Quả cầu sáng lên từ bên trong |
| 0.4 | Đốm Sáng **xuyên qua thủy tinh** bay thẳng lên trời, nhỏ dần, rồi dừng giữa các vì sao và sáng nhất bầu trời |
| 1.4 | Ngôi sao ấy **lao đi thành sao băng**: chéo từ trên-phải xuống dưới-trái, đuôi dài gold-cream (1.2s) |
| 1.9 | Hai sao băng nhỏ hơn bay theo, lệch thời gian |
| 2.2 | Bụi sáng rơi lả tả từ vệt sao băng. Chuông ngân. Nhạc trở lại đầy đủ |
| 2.6 | "Ngôi sao đã mang điều ước của em đi rồi." hiện viết tay |
| 4.4 | Tự chuyển sang S07 |

Không có ô nhập, không lưu gì.

---

## Scene 07 — The Final Moment · *"Keepsake"*

**Cảm xúc:** trọn vẹn, ấm áp, muốn giữ lại. **Cảnh đẹp nhất.**
**Color script:** lạnh 25 / ấm 75.

**Ý tưởng:** máy quay bắt đầu **bên trong** một khung cảnh quen thuộc: cây thông đã thắp, ngôi sao, ba hộp quà đã mở, hộp quà lớn với nắp nằm trên tuyết. Rồi máy quay **từ từ lùi ra** và người nhận nhận ra tất cả những khoảnh khắc vừa qua đang nằm trong một quả cầu tuyết. **Một món quà để giữ.**

```
┌──────────────────────┐
│                   ≋  │
│   Merry Christmas    │  hero, gold, ánh lấp lánh chạy qua chữ
│        2026          │  text-year, viền mảnh
│      ╭───────╮       │
│    ╱  ✦       ╲      │  quả cầu tuyết lớn (~78vw)
│   │   /\ ·  ·  │     │  bên trong: cây đã thắp + quà
│   │  /  \  ▢▢▢ │     │  tuyết xoáy bên trong
│    ╲ ▢◿ ▁▁▁▁  ╱      │
│      ╘═══════╛       │
│  To someone special. │  Dancing Script, cream
│ Hy vọng mùa Giáng    │  body, cream-dim
│ sinh này sẽ mang đến │
│ cho em thật nhiều    │
│ niềm vui.            │
│ MADE WITH A LITTLE   │  caption, cream-faint
│ MAGIC AND A LOT OF   │
│ CARE.                │
│   ↻ Mở lại món quà   │
└──────────────────────┘
```

| t | Sự kiện |
|---|---|
| 0.0 | Đuôi sao băng quét ngang màn hình, để lại một dải sáng ấm (opacity tối đa 0.35), rồi tan |
| 0.3 | Ta đang ở **cận cảnh** cây thông đã thắp (scale 2.6, toàn màn hình). Đèn bật lại một lượt nhanh |
| 0.8→3.8 | **Kéo máy quay ra** (scale 2.6 → 1, easeCinema, 3s). Viền thủy tinh của quả cầu hiện dần, rồi đế gỗ. Bên ngoài cầu là bầu trời sao. Tuyết trong cầu xoáy chậm |
| 3.0 | "Merry Christmas" hiện bằng mask từ dưới lên, kiểu chữ trong poster phim |
| 3.6 | "2026": từng chữ số nổi lên (stagger 120ms), rồi một vệt sáng chạy ngang qua |
| 4.4 | "To someone special." viết tay |
| 5.4 | Lời nhắn |
| 6.4 | Credit, rồi nút "Mở lại món quà", rồi caption "chạm để lắc quả cầu" (tự mờ đi sau 6s) |

**Trạng thái "sống mãi":**
- Tuyết trong cầu lắng dần. Đèn cây thở theo sóng. Khoảng 10–16s có một sao băng trên trời.
- **Chạm vào quả cầu:** cầu lắc (rotate ±5°, 0.8s), tuyết bên trong xoáy mạnh rồi lắng dần, có một nốt hộp nhạc. Chạm bao nhiêu lần cũng được: đây là "đồ chơi" của người nhận ở cuối món quà.
- Tuyết toàn cảnh rơi dày nhất (1.2), bokeh vàng và đỏ ở tiền cảnh.
- Desktop: parallax theo chuột; quả cầu nghiêng ±3°.

**Mở lại:** dải letterbox trượt vào, màn hình mờ về đêm (1s). Mọi trạng thái được reset (giữ lựa chọn nhạc), quay về S01 và bỏ qua caption tiêu đề. Nhạc không dừng, chỉ nhỏ lại rồi to dần.

---

## Phụ lục — Nhịp độ

| Scene | Thời gian chờ tối thiểu | Thời gian thường gặp | Mức năng lượng |
|---|---|---|---|
| 01 | 0s (chạm để hiện ngay) | 10s | ▁▂ |
| 02 | 0s | 12s | ▃▅ |
| 03 | 0s | 15s | ▅▇ |
| 04 | 0s | 25s | ▅▆ |
| 05 | 0s | 60–90s | ▃▂ |
| 06 | 1.5–4s | 15s | ▁ |
| 07 | — | tùy người nhận | ▆▇ |

Đường năng lượng có hai đỉnh (cây thông và finale) và hai thung lũng (thư và điều ước), như nhịp của một bộ phim ngắn.
