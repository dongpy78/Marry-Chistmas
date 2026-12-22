# Design System — Cinematic Christmas (v2)

> **Trạng thái:** v2, đã được chủ dự án duyệt ngày 21/12/2026.
> **Thay đổi chính so với v1:**
> 1. Thêm **ý tưởng xuyên suốt "Đốm Sáng"**: một đốm sáng ấm dẫn người nhận qua cả 7 phân cảnh.
> 2. Thêm **color script**: thế giới đi từ lạnh (ánh trăng) sang ấm (ánh nến) theo hành trình cảm xúc.
> 3. Thêm **light rig** cho từng phân cảnh và quy tắc "tuyết bắt sáng".
> 4. Thêm bộ quy tắc **chống "template AI"**.
> 5. Giới hạn độ sáng cho **xem trong phòng tối** (không còn màn hình trắng lóa).
> 6. Thay chấm tiến trình bằng **số chương kiểu phim**; tinh chỉnh nút, font và minh họa.

---

## 1. Ý tưởng thị giác

> *"Món quà thật ra là một đốm sáng nhỏ. Nó trốn trong hộp quà, thắp sáng cây thông, nằm trong con dấu lá thư, bay lên thành sao mang theo điều ước, và cuối cùng ở lại trong một quả cầu tuyết để em giữ."*

### 1.1 Đốm Sáng (The Little Light)
Đây là **sợi chỉ đỏ** của cả trải nghiệm. Nó vừa là motif thị giác, vừa là công cụ chuyển cảnh: mắt người nhận luôn bám theo đốm sáng, nên cảnh thay đổi mà không thấy bị "cắt".

| Phân cảnh | Đốm Sáng ở đâu |
|---|---|
| 01 | Một bóng đèn duy nhất bật sáng trên cây thông xa, là thứ đầu tiên người nhận để ý |
| 02 | Ánh sáng rò ra từ khe nắp hộp quà. Mở quà thì nó bay lên |
| 03 | Lơ lửng trên đỉnh cây. Chạm vào thì nó hóa thành ngôi sao, thắp cả cây |
| 04 | Nằm yên trên ngôi sao. Ánh sáng của nó chiếu xuống gốc cây |
| 05 | Phát sáng khẽ bên trong con dấu sáp trái tim |
| 06 | Từ quả cầu tuyết bay lên trời, thành một ngôi sao, rồi thành sao băng |
| 07 | Ngôi sao trên đỉnh cây thông bên trong quả cầu tuyết |

**Hình thức:** lõi 5–6px màu `#FFF8EC`, quầng trong 22px gold, quầng ngoài 90px gold opacity 0.12. Lung linh như ngọn nến (nhiễu 3% scale và opacity). Khi di chuyển thì để lại vài hạt bụi sáng mờ.
**Không phải nhân vật:** không mắt, không mặt, không hình trái tim. Nó dễ thương nhờ *cách cư xử* (chờ đợi, "gật" nhẹ khi được chạm, đi theo đường cong), không nhờ hình dáng.

### 1.2 Ba nguyên tắc hình ảnh
1. **Chiếu sáng có chủ đích:** mỗi khung hình chỉ có một nguồn sáng chính. Phần còn lại chìm trong bóng tối mềm.
2. **Chiều sâu ống kính:** 3 mặt phẳng (tiền cảnh nhòe, trung cảnh nét, hậu cảnh bokeh). Chuyển cảnh dùng ngôn ngữ máy quay: đẩy vào, lia lên, lia xuống, đổi tiêu cự, kéo ra.
3. **Vật liệu có thật:** giấy gói có hoa văn chìm, ruy băng satin có vệt sáng chạy, giấy thư có nếp gấp, sáp có độ bóng, thủy tinh có phản chiếu.

### 1.3 "Dễ thương nhưng không trẻ con"
- Dễ thương đến từ **hành vi và câu chữ**: quả châu đung đưa khi chạm, thẻ quà lắc lư trên sợi dây, tuyết dạt ra theo ngón tay, đốm sáng "chờ" người nhận.
- **Không** dùng: nhân vật hoạt hình, mặt cười, gấu, chữ tròn mập, màu pastel kẹo ngọt, trái tim bay khắp màn hình.
- Trái tim chỉ xuất hiện đúng **2 lần**, kín đáo: con dấu sáp, và một quả châu thủy tinh hình tim nhỏ giấu trên cây (chi tiết để người nhận tự phát hiện).

---

## 2. Màu

### 2.1 Màu gốc (từ brief)
| Token | Hex | Vai trò |
|---|---|---|
| `--c-night` | `#081525` | Nền chủ đạo |
| `--c-pine` | `#123D32` | Cây, lá |
| `--c-berry` | `#B72E3C` | Hộp quà, quả châu, sáp. **Chỉ là điểm nhấn** |
| `--c-gold` | `#E8C887` | Ánh sáng, nơ, viền, chữ nhấn |
| `--c-cream` | `#FFF5E6` | Chữ chính, giấy, tuyết |

### 2.2 Màu mở rộng
| Token | Hex | Dùng cho |
|---|---|---|
| `--c-night-deep` | `#040B15` | Đáy gradient, vignette |
| `--c-night-soft` | `#0F2238` | Đỉnh trời |
| `--c-moon` | `#A9BED3` | **Mới.** Ánh trăng lạnh: viền sáng trên lá và tuyết trước khi thắp đèn |
| `--c-pine-deep` | `#0A2620` | Cành phía sau |
| `--c-pine-mid` | `#164A3C` | Cành giữa |
| `--c-pine-light` | `#22604E` | Mép cành phía trước |
| `--c-berry-deep` | `#7E1C28` | Mặt tối hộp, sáp |
| `--c-berry-light` | `#D9505D` | Highlight quả châu |
| `--c-gold-deep` | `#B8935A` | Bóng ruy băng |
| `--c-gold-glow` | `#FFD98A` | Lõi phát sáng |
| `--c-bulb` | `#FFD9A0` | **Mới.** Đèn cây (trắng ấm khoảng 2700K, không dùng đèn nhiều màu) |
| `--c-cream-dim` | `rgba(255,245,230,.72)` | Chữ phụ |
| `--c-cream-faint` | `rgba(255,245,230,.45)` | Caption, credit |
| `--c-paper` | `#F6EAD4` | Giấy thư |
| `--c-kraft` | `#D9C2A0` | **Mới.** Thẻ quà ở Scene 04 |
| `--c-ink` | `#3A2A22` | Mực (nâu sẫm) |

### 2.3 Color script — nhiệt độ màu theo cảm xúc
Cả trải nghiệm là một "đường cong nhiệt độ": **lạnh và bí ẩn → ấm dần → lắng xuống dịu mát → ấm nhất ở cuối.**

```
Ấm  │                         ●05              ●07
    │              ●03(sau)  ╱    ╲            ╱
    │        ●02   ╱   ●04 ─╯      ╲          ╱
    │       ╱    ╱                  ╲   ●06  ╱
Lạnh│ ●01 ─╯  ●03(trước)             ╲──────╯
    └──────────────────────────────────────────
```
| Phân cảnh | Tỷ lệ lạnh/ấm | Mô tả |
|---|---|---|
| 01 | 80 / 20 | Trời trăng xanh, một đốm vàng ở xa |
| 02 | 60 / 40 | Spotlight ấm trên hộp quà, xung quanh vẫn lạnh |
| 03 trước khi thắp | 75 / 25 | Cây dưới ánh trăng, viền lá màu `--c-moon` |
| 03 sau khi thắp | 35 / 65 | Cây rực ánh vàng, mặt tuyết hắt ánh ấm |
| 04 | 35 / 65 | Gốc cây ấm |
| 05 | 20 / 80 | Ánh nến, giấy kem; ấm và riêng tư nhất |
| 06 | 70 / 30 | Bầu trời sao dịu mát, lắng đọng |
| 07 | 25 / 75 | Ấm và đầy đủ nhất, nhưng vẫn giữ trời đêm lạnh để làm nền tương phản |

Màu nền được điều khiển bằng 3 CSS var nội suy mượt giữa các phân cảnh: `--sky-top`, `--sky-bottom`, `--horizon-warmth`.

### 2.4 Quy tắc màu
- Diện tích gần đúng: 70% night, 15% pine, 10% gold và cream, 5% berry.
- Chữ trên nền tối: cream. Gold chỉ cho chữ ≥ 24px hoặc từ được nhấn.
- Contrast ≥ AA (cream/night ≈ 17:1, gold/night ≈ 11:1, ink/paper ≈ 11:1).
- Không dùng trắng tinh `#FFF` trên diện tích lớn. Không dùng đèn nhiều màu (RGB).

### 2.5 Giới hạn độ sáng (xem trong phòng tối)
Người nhận rất có thể mở link vào buổi tối, trong phòng tối. Một màn hình trắng lóa sẽ làm chói mắt và phá cảm xúc.
- Lớp sáng toàn màn hình: **opacity tối đa 0.35**, màu cream hoặc gold, không dùng trắng.
- Lớp sáng cục bộ (bloom quanh vật thể) được phép tới 0.7.
- Độ sáng trung bình của khung hình không vượt quá khoảng 35% (ước lượng bằng mắt khi QA).

---

## 3. Ánh sáng

### 3.1 Light rig từng phân cảnh
| Phân cảnh | Key light (nguồn chính) | Ambient | Horizon warmth | Vignette |
|---|---|---|---|---|
| 01 | Đốm Sáng trên cây xa (dưới, giữa) | 0.25 | 0.15 | 0.85 |
| 02 | Spotlight từ trên chiếu xuống hộp quà, sau đó là ánh sáng từ lòng hộp | 0.20 | 0.25 | 0.90 |
| 03 | Trăng (trên-trái) → ngôi sao và đèn cây | 0.22 → 0.40 | 0.20 → 0.55 | 0.85 → 0.75 |
| 04 | Đèn cây chiếu từ trên xuống | 0.40 | 0.55 | 0.75 |
| 05 | "Ánh nến" trên-trái chiếu vào giấy | 0.30 | 0.45 | 0.95 |
| 06 | Trăng lưỡi liềm + dải ngân hà | 0.18 | 0.10 | 0.80 |
| 07 | Cây trong quả cầu (giữa) + bầu trời | 0.40 | 0.65 | 0.70 |

### 3.2 Tuyết bắt sáng
Hạt tuyết đi vào vùng bán kính của key light sẽ sáng hơn (alpha × tối đa 1.6) và ngả màu ấm. Đây là chi tiết rẻ nhất mà "điện ảnh" nhất: giống tuyết rơi qua ánh đèn đường.

### 3.3 Công thức glow
| Mức | Cách làm | Dùng cho |
|---|---|---|
| `glow-soft` | `radial-gradient` trên một div riêng, opacity 0.25–0.45 | Hào quang sau vật thể |
| `glow-text` | `text-shadow: 0 0 24px rgba(232,200,135,.35)` | Tiêu đề vàng (không dùng cho chữ thường) |
| `glow-core` | Sprite gradient render sẵn (không dùng `feGaussianBlur` cho từng phần tử) | Đèn cây, Đốm Sáng, ngôi sao |
| `god-rays` | 3–5 dải gradient mảnh, mask hình nón, xoay rất chậm | Lòng hộp quà, ngôi sao |
| `bounce` | Elip gradient ấm trên mặt tuyết dưới nguồn sáng | Hộp quà, cây |

- **Mỗi khung hình tối đa 2 nguồn glow mạnh.**
- Glow động = animate `opacity` hoặc `scale` của lớp gradient tĩnh. Không animate `box-shadow` hay `filter` trên phần tử lớn.
- Vignette là lớp cố định, độ đậm thay đổi theo light rig.
- Film grain: PNG 128px lặp lại, opacity 0.035, chỉ ở tier `full`.
- Contact shadow: mọi vật thể đặt trên tuyết đều có bóng elip mềm, giúp vật thể "đứng" trong không gian chứ không trôi nổi.

---

## 4. Typography

| Vai trò | Font | Weight | Dùng cho |
|---|---|---|---|
| Display | **Cormorant Garamond** | 500, 600, 500 italic | "Merry Christmas", câu lớn, số năm, số chương |
| Script | **Dancing Script** | 500, 600 | Thư, thẻ quà, "Người đẹp ơi!", "To someone special.", chữ ký "Anh" |
| Body / UI | **Be Vietnam Pro** | 300, 400, 500 | Câu dẫn, nút, caption |

Dự phòng cho Script: **Charm** (nếu dấu tiếng Việt của Dancing Script bị lỗi chồng; kiểm tra ở P0).

### 4.1 Thang chữ (fluid)
| Token | Giá trị | Ví dụ |
|---|---|---|
| `text-hero` | `clamp(2.75rem, 12vw, 6.5rem)` / lh 0.95, tracking -0.01em | "Merry Christmas" |
| `text-year` | `clamp(3.5rem, 18vw, 8rem)` / lh 0.9, weight 500, lining nums | "2026" |
| `text-title` | `clamp(2.125rem, 8.5vw, 4rem)` / lh 1.05 | "Người đẹp ơi!" |
| `text-lead` | `clamp(1.3rem, 5vw, 1.875rem)` / lh 1.35 | Câu chúc, câu dẫn lớn (Cormorant italic) |
| `text-body` | `clamp(1rem, 4vw, 1.125rem)` / lh 1.6 | Câu dẫn nhỏ |
| `text-letter` | `clamp(1.25rem, 5vw, 1.5rem)` / lh 1.6 | Thư |
| `text-tag` | `clamp(1.15rem, 4.6vw, 1.35rem)` / lh 1.4 | Thẻ quà |
| `text-caption` | `0.75rem` / tracking 0.18em / uppercase / weight 400 | Nhãn phụ, credit, số chương |

### 4.2 Quy tắc chữ
- `text-wrap: balance` cho tiêu đề, `pretty` cho đoạn văn. Dòng tối đa 22ch (tiêu đề), 32ch (đoạn văn).
- Không gạch nối. Không dùng chữ nhỏ hơn 12px.
- Tiếng Anh dùng `lang="en"`; phần còn lại `lang="vi"`.
- **Cặp tương phản kiểu tạp chí:** chữ display lớn, nghiêng, đặt gần một caption nhỏ in hoa giãn chữ. Đây là "chữ ký" thị giác giúp tránh vẻ template.

---

## 5. Bố cục

- Mỗi phân cảnh: `min-height: 100svh`, grid 3 vùng: **chữ / vật thể / hành động**.
- **Không phải cảnh nào cũng căn giữa** (căn giữa mọi thứ là dấu hiệu template):
  - S01: chữ căn trái, ở 1/3 trên; cây xa lệch phải.
  - S02: "Người đẹp ơi!" căn trái, hộp quà ở giữa-phải.
  - S05, S07: căn giữa (cần trang trọng, đối xứng).
  - Còn lại: căn giữa, nhưng có phần tử lệch để tạo nhịp.
- Lề ngang `clamp(22px, 7vw, 56px)` cộng safe-area.
- Vùng hành động nằm trong **vùng ngón cái** (40% dưới màn hình). Nút cách đáy `max(28px, env(safe-area-inset-bottom) + 16px)`.
- Vật thể chính rộng `min(80vw, 440px)`.
- Desktop: giữ khung dọc ở giữa (tối đa 520px); hai bên là bầu trời, bokeh và parallax theo chuột. Không dàn ngang.
- Màn hình thấp (≤ 600px cao): vật thể co theo `svh`, không theo `vw`.

---

## 6. Component UI

### `PrimaryButton`
- Pill cao 52px, padding 30px, **viền mảnh 1px gold 60%, nền trong suốt** (không gradient, không kính mờ).
- Chữ Be Vietnam Pro 500, 15px, tracking 0.02em, màu cream. Bên trái có một sao 4 cánh nhỏ (SVG 10px, gold) lấp lánh mỗi 4s.
- Hào quang là một div riêng phía sau, "thở" opacity 0.25 ↔ 0.5 trong 3.2s.
- Khi chạm: scale 0.96, viền sáng lên 100%, 6–8 hạt lấp lánh bắn ra từ điểm chạm.
- Focus bằng bàn phím: outline 2px gold, offset 4px. Vùng chạm ≥ 44px.

### `TextButton`
- Chữ cream-dim, gạch chân 1px tự vẽ từ trái sang khi hover hoặc chạm. Dùng cho "Mở lại món quà".

### `SoundToggle`
- Tròn 40px ở góc trên phải (tính safe-area). Viền cream 15%, nền night 55%.
- Không dùng icon loa: thay bằng **3 vạch sóng nhỏ** tự vẽ (chuyển động khi đang phát, nằm phẳng khi tắt). Tinh tế hơn icon loa. Lucide `VolumeX` chỉ làm dự phòng.
- `aria-pressed`, `aria-label` "Bật nhạc" / "Tắt nhạc".

### `ChapterMark` (thay `SceneDots`)
- Góc trên trái: `02 ⁄ 07` bằng Cormorant italic 15px, opacity 0.5; số hiện tại màu gold.
- Khi chuyển cảnh, số cuộn lên kiểu đồng hồ lật. Ẩn ở S01 và S07.

### `TapHint`
- Hai vòng tròn mảnh màu gold lan ra từ vật thể (lệch pha 0.8s), xuất hiện sau 2.5s không tương tác, cộng caption nhỏ.
- Khi người nhận đã từng chạm thành công một vật thể, các gợi ý sau xuất hiện muộn hơn (4s), vì người nhận đã hiểu cách dùng.

### `Letterbox`
- Hai dải đen night-deep trên và dưới, mỗi dải 7svh. Chỉ xuất hiện ở đầu S01 ("phim bắt đầu") và khi Xem lại. Rút đi khi người nhận bấm "Khám phá món quà".

---

## 7. Các lớp (z-index)

| z | Lớp |
|---|---|
| 0 | `SkyBackdrop`: gradient, ngân hà, sao, trăng, cây xa (parallax theo camera) |
| 10 | `SnowCanvas` xa + bokeh |
| 20 | `SceneStage` (nội dung phân cảnh) |
| 25 | `Ember` (Đốm Sáng) |
| 30 | `SnowCanvas` gần |
| 40 | `FxCanvas` |
| 50 | `Atmosphere`: vignette, grain, lớp sáng toàn màn hình |
| 55 | `Letterbox` |
| 60 | HUD: `SoundToggle`, `ChapterMark` |

Lớp 25–55 luôn `pointer-events: none` (Ember nhận chạm thông qua vùng chạm của phân cảnh, không qua chính nó).

---

## 8. Minh họa (SVG)

Phong cách chung: **flat-có-chiều-sâu**. Mỗi mảng có gradient 2–3 điểm, ánh sáng chính từ trên-trái, rim light ở mép đối diện. Không viền đen, không nét outline đều. Mép có độ "mềm" (path cong, không góc nhọn tuyệt đối).

### 8.1 Hộp quà (S02)
- Góc nhìn 3/4 từ trên xuống 15°. Có mặt trước, mặt bên, mặt nắp.
- Thân màu berry; mặt bên tối hơn (`--c-berry-deep`). Hoa văn bông tuyết chìm opacity 6%.
- Ruy băng satin gold 2 chiều. Vệt sáng satin là một dải gradient chạy dọc ruy băng.
- Nơ: 2 vòng nơ có độ dày (mặt trong tối hơn), nút thắt, 2 đuôi cắt chữ V.
- **Khe nắp** là một đường mảnh chạy quanh: tối khi idle, rò sáng khi sắp mở.
- Bóng tiếp xúc trên tuyết, ánh hắt (bounce) ấm.
- Tách lớp để animate: `body-front`, `body-side`, `ribbon-body`, `lid-top`, `lid-front`, `lid-side`, `ribbon-lid`, `bow-loop-l`, `bow-loop-r`, `bow-knot`, `tail-l`, `tail-r`, `seam-light`, `inner-glow`.

### 8.2 Cây thông (S03, S07)
- **Dáng thanh:** tỷ lệ cao/rộng khoảng 1.6. Ngọn hơi nghiêng 2° cho tự nhiên.
- **7 tầng, mỗi tầng 5–10 "chùm cành" rủ xuống** chồng lên nhau, chia 3 lớp độ sâu. *(P4: tăng từ 6 tầng để viền cây bớt giống tam giác xếp chồng; mỗi chùm cành có mép trên cong "vai" rồi rủ ở ngọn.)*
  - Lớp sau: `--c-pine-deep`, nhỏ, nằm sau.
  - Lớp giữa: `--c-pine-mid`.
  - Lớp trước: `--c-pine-light` ở mép trên, chuyển xuống `--c-pine` ở dưới.
- Mép mỗi chùm cành có **viền "lá kim"**: các nét stroke ngắn, mảnh, xiên theo hướng cành rủ (sinh bằng code theo seed cố định, nên ổn định giữa server và client).
- **Dây đèn xoắn ốc** từ đỉnh xuống gốc: đoạn chạy **phía trước** cây được vẽ trên cùng và sáng; đoạn chạy **phía sau** bị cành che một phần và mờ 40%. Tạo ảo giác dây quấn quanh cây 3D.
- 40 bóng đèn trắng ấm (`--c-bulb`) cộng 6 bóng gold.
- 9 quả châu: berry bóng, gold mờ, cream thủy tinh trong (có phản chiếu cửa sổ nhỏ), và 1 **quả châu hình trái tim nhỏ bằng thủy tinh** giấu ở tầng 4, bên phải.
- **Ngôi sao:** sao 8 tia mảnh (4 tia dài, 4 tia ngắn), kiểu "sao Bắc Đẩu", thanh lịch, không dùng sao 5 cánh hoạt hình. Khi chưa thắp, sao là viền thủy tinh mờ.
- Gốc cây: thân nâu ngắn, tuyết đọng, 3 hộp quà nhỏ (dùng lại ở S04).
- Ánh trăng (trước khi thắp): viền `--c-moon` 30% ở mép trên-trái các chùm cành. Sau khi thắp: viền gold.

### 8.3 Ba hộp quà nhỏ và thẻ quà (S04)
| # | Hình dáng | Màu | Ruy băng |
|---|---|---|---|
| 1 | Hộp cao, hẹp | Berry | Gold, nơ nhỏ |
| 2 | Hộp rộng, thấp | Pine | Cream, buộc chéo |
| 3 | Hộp tròn (kiểu hộp mũ) | Cream | Berry, nơ lệch |

- **Thẻ quà:** giấy kraft `--c-kraft`, góc cắt vát, có lỗ xỏ dây viền kim loại gold, sợi dây mảnh. Chữ viết tay màu mực. Mỗi thẻ có một hình nhỏ in mờ ở góc (lấp lánh / ngôi sao / bông tuyết) tương ứng với lời chúc.

### 8.4 Phong bì và thư (S05)
- Phong bì giấy cream có thớ, **lót trong nắp màu pine có họa tiết bông tuyết vàng nhỏ** (lộ ra khi mở, tạo bất ngờ thị giác).
- Viền gold mảnh bên trong. Mặt trước có chữ viết tay "Gửi em".
- Sáp đỏ hình trái tim: bóng đổ, highlight cong, mép sáp chảy không đều, có dập nổi một ngôi sao nhỏ ở giữa tim.
- Thư: giấy `--c-paper`, **gấp ba** (2 nếp gấp mờ vẫn còn khi mở ra, đúng như thư thật), mép giấy hơi răng cưa (deckle), gradient sáng từ trên-trái.

### 8.5 Quả cầu tuyết (S06, S07)
- Cầu thủy tinh: viền sáng mỏng, highlight cong lớn ở trên-trái, phản chiếu mờ ở dưới-phải, khúc xạ nhẹ (nội dung bên trong scale 0.98).
- Đế gỗ tối có viền gold mảnh.
- S06: bên trong có cây thông nhỏ (đã sáng). S07: bên trong là **cả khung cảnh của hành trình** (cây đã thắp, 3 hộp quà đã mở, hộp quà lớn và nắp hộp).

### 8.6 Bầu trời (S06, S07)
- Dải ngân hà: 2 lớp gradient mờ chéo cộng nhiễu (render sẵn).
- Trăng lưỡi liềm mảnh, màu `--c-moon`, có quầng.
- 120–180 sao có kích thước và nhịp lấp lánh khác nhau.

---

## 9. Quy tắc chống "template AI"

**Không:**
- Thẻ glassmorphism, `backdrop-blur` làm phong cách chủ đạo.
- Gradient tím, hồng hoặc xanh neon; chữ gradient cầu vồng.
- Mọi thứ căn giữa với khoảng cách giống hệt nhau.
- Hiệu ứng "blur-in" cho mọi dòng chữ. Blur chỉ dùng cho tiêu đề S01.
- Mọi thứ cùng bồng bềnh lên xuống. Mỗi khung hình chỉ **một** vật thể có chuyển động idle.
- Icon Lucide làm trang trí; emoji; hiệu ứng con trỏ gõ chữ; mạng hạt nối dây kiểu particles.js.
- Pháo hoa hoặc confetti phủ toàn màn hình.
- Nút gradient đặc có đổ bóng lớn.

**Có:**
- Một nguồn sáng, một tiêu điểm, nhiều khoảng tối.
- Ngôn ngữ máy quay thật (đẩy, lia, đổi tiêu cự, kéo ra).
- Chất liệu và chi tiết nhỏ: nếp gấp, sợi dây, khe sáng, lá kim, phản chiếu thủy tinh.
- Kiểu chữ tạp chí: chữ display nghiêng lớn đặt cạnh caption nhỏ in hoa.
- Nhịp điệu: có khoảng lặng, có lúc chậm, có cao trào.
