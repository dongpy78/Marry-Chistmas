# VISUAL POLISH REPORT — P8

Ngày: 22/12/2026. Dựa trên `docs/CREATIVE_REVIEW.md` (điểm P7: **70/100**).
Trạng thái: **dừng tại điểm nghiệm thu P8**. Chưa làm P9–P10. Không deploy.

## 0. Cách khôi phục bản P7
- Git local đã được khởi tạo trước khi sửa. Có 3 commit:

  | Commit | Nội dung |
  |---|---|
  | `6d8710d` (tag `p7-checkpoint`) | Bản P7 nguyên vẹn |
  | `36bf2bb` | P8 nhóm Critical |
  | `2e54232` | P8 nhóm High, Medium, Low |
  | commit cuối | Sửa vị trí dòng gợi ý ở S07, cùng các báo cáo |

- Quay về P7: `git checkout p7-checkpoint`.
- Bỏ một nhóm thay đổi: `git revert <commit>`.

## 1. Cách kiểm tra (để biết mức độ tin cậy)
- **Môi trường:**
  - Bản production local (`next build` rồi `next start`).
  - Playwright điều khiển Chrome headless trên Windows, giả lập cảm ứng, DPR 2.
- **Cấu hình đã chạy trọn hành trình S01→S07, kể cả nút "Mở lại món quà":** 320×568, 375×667, 390×844, 393×852, 430×932, 1440×900, và 390×844 bật reduced-motion.
- **Ảnh trước** nằm trong `docs/screenshots/p8-review/` (bản P7). **Ảnh sau** nằm trong `docs/screenshots/p8/`.
- **Chưa thử:** iPhone thật, Safari. Chưa nghe âm thanh bằng tai.
- **FPS:** máy lúc đo P8 bận hơn lúc review P7, nên số đo P7 cũ không so trực tiếp được. Em đã build lại bản P7 từ tag `p7-checkpoint` và đo **xen kẽ P7 và P8, 4 cặp, CPU chậm 4×** (mục 4.3).

## 2. Đã thay đổi gì

### Critical
| # | Vấn đề (P7) | Thay đổi | File |
|---|---|---|---|
| C1 | Thư gấp lại thành khối chữ nhật kem trơn | 3 tấm gấp vẫn giữ chữ của thư. Mặt sau có mực thấm ngược rất nhạt (13%). Sau đó khối thư thu nhỏ và rơi khỏi khung | `Scene05Letter.tsx` |
| C2 | Lia S02→S03 có hai đường chân trời | Mặt tuyết S02 mờ đi ngay khi máy quay lia. Mặt tuyết S03 hiện ở nửa sau cú lia. `SnowGround` cao 160svh nên mép dưới không lộ | `Scene02Gift.tsx`, `Scene03Tree.tsx`, `SnowGround.tsx` |
| C3 | Bộ sưu tập 3 thẻ ở S04 chữ khoảng 7px | Ba thẻ treo so le ở tỷ lệ 0.66, dây dài ngắn khác nhau, nằm trong dải trống giữa khung. Chữ hiệu dụng **12,1px** ở 320/375/390 | `Scene04Wishes.tsx` |

### High
| # | Thay đổi | File |
|---|---|---|
| H1 | Tốc độ viết thư: thân 55 → 75 ký tự/s; lời chào và dòng kết 26 → 40 ký tự/s; nghỉ giữa đoạn 450 → 280ms; nút hiện sau chữ ký 1.8 → 1.0s. Giữ nhịp chữ ký "Anh". **Chạm để hiện hết vẫn hoạt động. Không đổi chữ nào** | `Scene05Letter.tsx`, `HandwrittenReveal.tsx` (thêm `minLineDur`) |
| H2 | Giấy ấm và tối hơn, có vignette ở mép. Quầng nến phía sau thư. Bỏ mặt trăng ở S05 | `Envelope.tsx`, `Scene05Letter.tsx`, `SceneDirector.ts` |
| H3 | Tuyết trong quả cầu ngả xanh trăng, có vũng sáng ấm dưới cây, có gờ tuyết. Quầng ấm quanh cầu | `SnowGlobe.tsx` |
| H4 | Tiêu đề S07 lớn hơn (33 → 37px ở 390), có quầng sáng. "2026" lớn hơn. Gợi ý "chạm để lắc" chuyển sang chữ thường nghiêng nhỏ nằm dưới đế. Lời nhắn dùng `text-pretty` | `Scene07Finale.tsx` |
| H5 | Quả cầu ở 320×568 tăng **167 → 197px** (khoảng chừa cho gợi ý 22 → 15px; lời nhắn còn 2 dòng) | `Scene07Finale.tsx` |
| H6 | Hộp quà S02 khi mở: có thành sau và thành trái trong bóng, mép giấy dày bắt sáng, nguồn sáng khuất sau thành trước. **Ruy băng ở lại trên nắp.** Nắp có bóng tiếp xúc trên tuyết. Tia sáng hẹp hơn (±26° → ±18°), ấm hơn. Đốm Sáng ở lại miệng hộp thêm 0.35s | `GiftBox.tsx`, `Scene02Gift.tsx` |
| H7 | Canvas tuyết trong quả cầu đo bằng kích thước layout (không bị scale ×2.6 của cú kéo máy quay làm phình) | `resize.ts`, `SnowGlobe.tsx` |
| H8 | Nút điều ước S06 hiện ở 3.0s, mờ vào trong 1.2s (trước là 4s). Vòng thở rõ hơn (đỉnh 0.6 → 0.75, có quầng nhẹ) | `Scene06Wish.tsx` |

### Medium và Low
| # | Thay đổi | File |
|---|---|---|
| M1 | S01: câu dẫn rộng 21/19ch → 28/25ch, còn 2 dòng mỗi câu ("Giữa rất nhiều điều đặc biệt của / mùa Giáng sinh..."). Cụm chữ hạ xuống một chút | `Scene01Beginning.tsx` |
| M3 | S03: nút "Đi tiếp nào" chỉ hiện **sau khi lời nhắn viết xong** (lời nhắn 28 → 34 ký tự/s). Màu vàng của lời nhắn giữ nguyên vì hợp với cây đã thắp | `Scene03Tree.tsx` |
| M4 | S03→S04: nút và chữ của S03 tắt trong 0.25–0.35s, không còn "bóng ma" nút giữa khung | `Scene03Tree.tsx` |
| M6 | S04 hộp #2 khi mở: mặt sau chỉ ngả một nửa (0.3 → 0.56), mặt trước đổ ít hơn, có mép giấy bắt sáng và bóng ở bản lề | `WishBoxes.tsx` |
| M8 | HUD: số chương có bóng chữ tĩnh, đọc được khi nằm trên cành cây | `Hud.tsx` |
| L1 | Số chương lật có mask mờ ở mép trên và dưới | `Hud.tsx` |
| L2 | Gợi ý tiếng Việt chuyển từ caption in hoa sang chữ thường nghiêng (lớp `.hint`). Không đổi câu chữ | `globals.css`, S02, S03, S04, S07 |
| L3 | Lời nhắn S07 không còn chữ mồ côi | `Scene07Finale.tsx` |
| L4 | Công tắc nhạc S01: vùng chạm đo được 236×44px. Viền rõ hơn. Núm gạt chạy bằng `transform` thay vì `left` | `SoundOptIn.tsx` |
| L5 | Không còn mặt trăng ở S05 và lúc chuyển S05→S06 | `SceneDirector.ts` |

### Đã cân nhắc và không làm
| # | Lý do |
|---|---|
| M2 (độ chênh trước/sau khi thắp cây), M7 (vệt sọc trên lá) | Cây đã được duyệt ở P4. Cần chủ dự án đồng ý trước khi sửa |
| M5 (khung dài khi mount cảnh), M9 (cú đẩy vào S01→S02) | Hai việc gắn với nhau, cần trace hiệu năng. Để sang P9 |
| Đổi màu lời nhắn S03 sang cream | Thử trên ảnh thấy màu vàng hợp với cây đã thắp hơn, nên không đổi |

### Đã sửa lại sau khi xem ảnh "sau"
Trong lúc làm, em hoàn tác hoặc chỉnh lại những thay đổi chưa đạt:
- **Quầng sáng lòng hộp S02 tràn ra ngoài mép miệng hộp.** Thêm `clipPath` theo miệng hộp.
- **Câu dẫn S01 bị tách "đặc / biệt" do `text-balance`.** Đổi sang `text-pretty`.
- **S03: nút hiện sau 6,45s ở lần đo đầu, chờ quá lâu.** Viết lời nhắn nhanh hơn, còn 5,9s.
- **S07 ở 320px: dòng gợi ý cắt ngang viền vàng của đế** (do rút khoảng chừa xuống 4px). Nâng lên 15px. Quả cầu 206 → 197px, vẫn đạt mục tiêu ≥195px.
- **Tấm thư gấp: lần sửa đầu vẫn để lộ mặt sau xám trống.** Thêm lớp mực thấm ngược và cho khối thư rơi khỏi khung nhanh hơn.
- **Tuyết trong quả cầu: lần chỉnh đầu vẫn chói.** Hạ thêm gradient và vũng sáng (0.72 → 0.52).

## 3. Bằng chứng trước/sau (ảnh trong `docs/screenshots/p8/`)
| So sánh | Ảnh |
|---|---|
| S02→S03 lúc 2.2s (hai chân trời → một) và S04 bộ sưu tập (7px → 12px) | `compare-s02-t23-and-s04-collection.png` |
| S05→S06 lúc 0.7s (khối trơn → thư có chữ) và S07 khung mở đầu (xám trắng → tối, ấm) | `compare-t56-fold-and-s07-open.png` |
| Tờ thư (giấy dịu hơn) và S07 khung kết (chữ lớn hơn, gợi ý nằm dưới đế) | `compare-s05-letter-and-s07-final.png` |
| Miệng hộp S02 và nắp | `compare-s02-box-mouth-lid.png` |
| Hộp #2 S04 khi mở | `compare-s04-box2-open.png` |
| Vòng thở S06 | `compare-s06-breath-ring.png` |
| Bóng ma nút S03→S04 | `compare-t34-ghost.png` |
| Câu dẫn S01 | `compare-s01-lead-before.png`, `compare-s01-lead-after.png` |
| Số chương HUD trên cành | `compare-hud-chapter.png` |
| Công tắc nhạc | `compare-s01-sound-switch.png` |

Ngoài ra có ảnh "sau" của từng cảnh ở 390×844, các khung chính ở 320, 375, 430 và 1440, và S07 ở reduced-motion.

## 4. Số đo

### 4.1 Nhịp và bố cục
| Hạng mục | P7 | P8 |
|---|---|---|
| S05: từ lúc chạm phong bì tới nút "Em đọc xong rồi" (không chạm thêm) | 16,3–17,0s | **12,2–12,5s** (6 viewport) · reduced-motion 9,4 → 8,1s |
| S06: nút điều ước hiện | 3,97–4,18s | **3,0–3,5s** (mờ vào chậm 1.2s) |
| S03: từ lúc chạm sao tới nút đi tiếp | ~4,7s (nút hiện khi lời nhắn chưa xong) | ~5,9s (nút hiện **sau** lời nhắn). Chờ lâu hơn 1,2s, đổi lại không còn lỗi hiện nút sớm |
| S02: Đốm Sáng ở miệng hộp trước khi rời cảnh | 3,25s | 3,6s |
| Quả cầu S07: 320 / 375 / 390 / 430 | 167 / 257 / 351 / 387px | **197** / 258 / 351 / 387px |
| Tiêu đề S07 ở 320 / 390 / 430 | 29,6 / 33,2 / 36,6px | 28,5 / **37,4** / **41,3**px (ở 320 giữ nhỏ để cách nút HUD 11px) |
| Chữ thẻ nhỏ ở bộ sưu tập S04 | ~7–8px | **12,1px** |
| Tràn ngang | 0 | **0** ở mọi cảnh, mọi cấu hình |
| Console error/warning | 0 | **0** ở mọi cấu hình |

### 4.2 Độ sáng khung hình (luminance trung bình của ảnh chụp, 390×844)
| Khung | P7 | P8 | Ghi chú |
|---|---|---|---|
| S05 tờ thư (đang viết / đã ký) | 56,3% / 56,0% | **49,6% / 49,7%** | Vẫn trên mức ~35% của `DESIGN_SYSTEM`. Tờ giấy chiếm phần lớn khung, nên muốn xuống 35% thì giấy phải xám. Cần chủ dự án xem trên iPhone (ban đêm, độ sáng thấp) |
| S07 mở đầu 0.3s / 1.3s | 37,0% / 40,5% | **29,3% / 31,8%** | Đạt (≤35%). Pixel sáng trên 70%: 13–20% → dưới 1% |
| S07 khung kết | 17,7% | 16,9% | |
| S06 chờ | 14,1% | 13,6% | Gò tuyết không còn chói (pixel sáng 2,4% → 0,7%) |
| S02 mở quà 2.2s | 14,8% | 16,7% | Ảnh P7 ở mốc này đã sang cây S03. Ảnh P8 là khoảnh khắc món quà, tia sáng vẫn ấm |
| S04 bộ sưu tập | 19,5% | 24,8% | Ba thẻ kraft lớn hơn |

### 4.3 Hiệu năng
**Bộ nhớ canvas** (H7):
| Viewport | P7 | P8 |
|---|---|---|
| 390 | 2162² (4,7 MP) | **618²** (0,38 MP) |
| 320 | 1616² | **362²** |
| 1440 | 1784² | **325²** |

Hạt tuyết trong cầu về đúng cỡ thiết kế.

**Các số khác:** JS heap 11–14 MB; DOM 919–926 node (+15 do tấm thư gấp có chữ); SVG filter 0.

**FPS:** Chrome headless vẽ bằng CPU, CPU chậm 4×, 390×844, trung vị của 4 lượt xen kẽ trên cùng máy và cùng thời điểm:

| Đoạn | P7 | P8 |
|---|---|---|
| S01 chờ | 52,3 | 55,4 |
| Chuyển 01→02 | 20,4 | 23,3 |
| S02 mở quà + chuyển 02→03 | 37,2 | 43,3 |
| S03 thắp / đã sáng | 48,8 / 59,2 | 48,2 / 58,4 |
| Chuyển 03→04 | 44,3 | 42,7 |
| S04 ba hộp | 58,0 / 55,8 / 57,7 | 58,1 / 56,0 / 57,4 |
| Chuyển 04→05 | 27,3 | 26,1 |
| S05 mở và viết | 57,5 | 57,8 |
| Chuyển 05→06 + S06 | 53,2 | 50,0 |
| S06 thở / ước | 60 / 57,6 | 59,8 / 55,7 |
| S07 kéo ra / chờ / lắc | 44,1 / 53,9 / 51,0 | 43,9 / 53,5 / 50,7 |

**Kết luận:** không có suy giảm đáng kể. P8 tốt hơn ở S01 và S02, chậm hơn khoảng 3fps lúc thư gấp lại (các tấm gấp giờ có chữ). Còn lại nằm trong mức nhiễu.

Lưu ý: số tuyệt đối thấp hơn bảng trong `CREATIVE_REVIEW.md` vì lần này máy bận hơn. Hai khung dài khi mount cảnh (01→02, 04→05) vẫn còn. Đây là M5, để sang P9.

### 4.4 Chức năng
| Kiểm tra | Kết quả |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | ✅ sạch, `/` vẫn là static |
| Trọn 7 cảnh ở 6 viewport + reduced-motion | ✅ đi hết, không kẹt nút nào |
| Nút "Mở lại món quà" | ✅ về S01 sau ~1,2s nút "Khám phá" hiện lại; `sessionStorage` chỉ có khóa cảnh (`scene=beginning`) |
| Âm thanh | ✅ đúng 1 `AudioContext` cho cả hành trình. Tắt ở HUD → `suspended`; bật lại → `running`. Sau khi mở lại, công tắc S01 hiện "bật" đúng trạng thái; gạt tắt → `suspended` ngay. **Chưa nghe bằng tai** |
| Reduced-motion | ✅ đủ nội dung. Thư 8,1s. Không kéo máy quay. Canvas quả cầu 464² |
| Lắc quả cầu, chạm để hiện hết thư, chạm hiện nút sớm ở S06 | ✅ |

## 5. Chấm điểm lại (dựa trên bằng chứng ở trên)

| Tiêu chí | P7 | P8 | Lý do thay đổi |
|---|---|---|---|
| Visual Design (20) | 13 | **15** | Hộp quà có chiều sâu, giấy thư ấm, tuyết trong cầu có kết cấu, thẻ treo thành bộ sưu tập. Còn: hàng thông xa ở S01 kiểu clip-art, sọc dọc trên lá cây (M7), quà trong cầu nhỏ |
| Motion Design (20) | 14 | **16** | Hết hai đường chân trời, hết khối giấy trơn, hết bóng ma nút. Còn: khung dài khi mount cảnh (M5) |
| Emotional Experience (20) | 14 | **16** | Thư nhanh hơn 4s mà vẫn chậm hơn tốc độ đọc. Cảnh kết mở bằng khung tối và ấm. Khoảnh khắc món quà dài hơn. Tờ thư vẫn sáng (49,7%) |
| Mobile UX (15) | 11 | **13** | Thẻ đọc được, quả cầu 197px ở 320, gợi ý không đè đế, câu dẫn S01 không còn cột hẹp |
| Creativity & Originality (10) | 7 | **7** | Không thêm ý tưởng mới, đúng yêu cầu |
| Performance (10) | 8 | **8** | Canvas quả cầu giảm khoảng 12 lần. FPS không đổi. Khung dài khi mount vẫn còn |
| Polish & Detail (5) | 3 | **4** | Số chương có mask, HUD đọc được, nút hiện đúng lúc |
| **Tổng** | **70** | **79** | |

| Cảnh | P7 | P8 | Thay đổi chính |
|---|---|---|---|
| S01 | 69 | **72** | Câu dẫn, công tắc nhạc |
| S02 | 66 | **74** | Lòng hộp, nắp giữ ruy băng, một chân trời, tia sáng ấm |
| S03 | 75 | **77** | Nút sau lời nhắn, không bóng ma. Cây chưa sửa (đã duyệt ở P4) |
| S04 | 70 | **77** | Bộ sưu tập đọc được, hộp #2, HUD |
| S05 | 76 | **80** | Nhịp viết, giấy ấm, tấm gấp có chữ |
| S06 | 72 | **75** | Nút ở 3s, vòng thở rõ, tuyết cầu dịu |
| S07 | 73 | **79** | Chữ kết, quả cầu ở 320, khung mở đầu, canvas |

Ước tính trong `CREATIVE_REVIEW.md` là 80–83 nếu làm đủ Critical và High. Thực tế đạt 79, vì ba lý do:
- Tờ thư chưa xuống được mức độ sáng mục tiêu.
- Hai mục về cây (M2, M7) chưa làm vì cần chủ dự án đồng ý.
- Khung dài khi mount cảnh chưa sửa.

## 6. Giới hạn và việc cần chủ dự án xem
1. **Chưa thử trên iPhone thật hay Safari.** Cần xem nhất:
   - cú kéo máy quay ở S07;
   - tờ thư trong phòng tối (có chói không);
   - tấm thư gấp có mực thấm ngược (có thấy tự nhiên không).
2. **Chưa nghe âm thanh bằng tai.** Chỉ kiểm tra trạng thái `AudioContext`.
3. **Nhịp mới cần chủ dự án duyệt:**
   - thư khoảng 12s (trước 16s);
   - nút S06 ở 3s (trước 4s);
   - nút S03 hiện sau lời nhắn, khoảng 5,9s (trước 4,7s);
   - S02 giữ Đốm Sáng thêm 0.35s.
4. **Cây thông** (M2 độ chênh khi thắp, M7 vệt sọc trên lá): có muốn sửa không? Cây đã duyệt ở P4 nên em chưa đụng.
5. **Để sang P9:** khung dài khi mount cảnh 01→02 và 04→05 (M5, M9). Cần trace trên thiết bị thật.
