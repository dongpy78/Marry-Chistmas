# Animation Spec (v2)

> **Trạng thái:** v2, đã được chủ dự án duyệt ngày 21/12/2026.
> **Thay đổi chính so với v1:**
> 1. Thêm **World Camera**: một hệ tọa độ máy quay chung, giúp chuyển cảnh liền mạch.
> 2. Thêm **hệ thống Đốm Sáng (Ember)**: một phần tử sống suốt trải nghiệm, bám theo "mỏ neo" do từng cảnh khai báo.
> 3. Nâng cấp tuyết: bắt sáng theo key light, gió giật, bông tuyết "hero", dạt ra theo ngón tay.
> 4. Viết lại chuỗi animation của hộp quà, cây thông, phong bì và finale theo storyboard v2.
> 5. Thêm **đồng bộ âm thanh và chuyển động**, cùng đặc tả hộp nhạc (phương án C).
> 6. `AnimatePresence` đổi từ `mode="wait"` sang các cảnh **chồng lên nhau**, để không có khung hình trống.
> 7. Thêm quy tắc riêng cho iPhone.

Nguyên tắc: **mỗi chuyển động phải trả lời được câu hỏi "nó khiến người nhận cảm thấy gì?"**

---

## 1. Token

### Easing
| Token | Giá trị | Dùng cho |
|---|---|---|
| `easeCinema` | `[0.22, 1, 0.36, 1]` | Mặc định: xuất hiện, camera |
| `easeDolly` | `[0.65, 0, 0.35, 1]` | Camera đẩy vào hoặc kéo ra dài (tăng tốc, giảm tốc đều như ray máy quay) |
| `easeSoftIn` | `[0.4, 0, 0.6, 1]` | Biến mất |
| `easeLift` | `[0.16, 1, 0.3, 1]` | Vật thể nhấc lên (nắp, thư, con dấu) |
| `easeBreath` | `[0.45, 0, 0.55, 1]` | Vòng lặp thở |

### Spring
| Token | stiffness / damping / mass | Dùng cho |
|---|---|---|
| `springPress` | 500 / 30 / 1 | Nhấn nút |
| `springPop` | 260 / 12 / 1 | Nắp hộp #1, thẻ quà #1 (nảy) |
| `springGentle` | 120 / 20 / 1 | Thẻ quà #2 và #3, phong bì |
| `springPendulum` | 60 / 6 / 1.2 | Thẻ quà và quả châu đung đưa (dao động tắt dần khoảng 3 nhịp) |
| `springEmber` | 70 / 14 / 0.8 | Đốm Sáng bám theo mỏ neo (có độ trễ mềm) |

### Thời lượng
`micro 150` · `short 350` · `base 700` · `long 1200` · `dolly 3000` · `epic ≤ 3600` (ms).
**Không chuỗi nào dài quá 3.6s mà không tua được bằng cách chạm.**

---

## 2. Motion Tier

`useMotionTier()` trả về `'full' | 'lite' | 'reduced'`.

| Điều kiện | Tier |
|---|---|
| `prefers-reduced-motion: reduce` | `reduced` |
| `hardwareConcurrency ≤ 4`, `deviceMemory ≤ 4`, `saveData`, hoặc FPS < 45 trong 2s đầu | `lite` |
| Còn lại | `full` |

> Lưu ý iPhone: Safari không có `deviceMemory`, còn `hardwareConcurrency` thường là 6. Vì vậy trên iPhone, tier chủ yếu được quyết định bởi **FPS đo thực tế**. `FrameBudget` đo 2s đầu ở S01 (lúc chỉ có tuyết), và tiếp tục theo dõi: dưới 40fps quá 3s thì hạ một bậc (không bao giờ nâng lại).

| Thông số | full | lite | reduced |
|---|---|---|---|
| Hạt tuyết mobile / desktop | 150 / 260 | 80 / 130 | 30 / 40 (chậm, không đung đưa) |
| Tuyết bắt sáng, gió giật, hero flake | có | bắt sáng thì có, còn lại không | không |
| Tuyết dạt theo ngón tay | có | có | không |
| Bokeh | 14 | 7 | 5 tĩnh |
| Hạt lấp lánh khi mở quà | 100 | 50 | 0 |
| DPR canvas tối đa | 2 | 1.5 | 1.5 |
| Film grain | có | không | không |
| Blur trong đổi tiêu cự / chữ S01 | có (≤ 6px) | không | không |
| Camera (đẩy, lia, kéo) | đầy đủ | đầy đủ, biên độ 70% | cross-fade 500ms |
| Đốm Sáng bay giữa mỏ neo | đường cong + vệt bụi | đường cong | fade tại chỗ |
| 3D (nắp phong bì, gấp thư) | rotateX thật | rotateX thật | fade |
| Đèn cây | sóng sáng | sóng sáng, cập nhật 30fps | sáng tĩnh |

---

## 3. World Camera

### 3.1 Khái niệm
Một store nhỏ (ngoài React state, dùng Motion `MotionValue`) giữ `camera = { x, y, scale, focus }`:
- `SkyBackdrop` đọc camera và dịch các lớp theo hệ số parallax: sao 0.15, ngân hà 0.2, trăng 0.25, cây xa 0.5, bokeh 0.8.
- `SnowCanvas` đọc `camera.y` để dịch tuyết (lớp gần dịch nhiều hơn) và đọc `camera.scale` để tạo cảm giác máy quay đẩy vào.
- `SceneStage` dùng các variant `enter` / `exit` theo hướng camera.
- `focus` (0..1) điều khiển "độ sâu trường ảnh": 1 là trung cảnh nét; giá trị thấp hơn làm nền mờ đi bằng cách cross-fade sang lớp nền đã blur sẵn (không animate `filter` trên lớp lớn).

### 3.2 Vị trí camera mỗi cảnh
| Scene | y (đơn vị: chiều cao màn hình) | scale | focus | Ghi chú |
|---|---|---|---|---|
| 01 | 0 | 1.0 | 1 | Góc rộng |
| 02 | 0 | 1.6 → (reset 1.0 sau khi vào cảnh) | 1 | Đẩy vào đốm sáng ở cây xa |
| 03 | -1.0 | 1.0 | 1 | Lia lên |
| 04 | -0.6 | 1.0 | 1 | Lia xuống gốc cây |
| 05 | -0.6 | 1.0 | 0.3 | Đổi tiêu cự: nền mờ, phong bì nét |
| 06 | -2.2 | 1.0 | 1 | Lia lên trời |
| 07 | -2.2 | 1.0 | 1 | Kéo máy quay ra **bên trong** cảnh (xem §6.6) |

### 3.3 Chuyển cảnh
Các cảnh **chồng lên nhau** trong lúc chuyển (cảnh cũ `position: absolute` khi đang exit), nên không bao giờ có khung hình trống.

| Từ → Đến | Kiểu | Thời lượng | Chi tiết |
|---|---|---|---|
| 01→02 | Đẩy vào | 1.4s easeDolly | Letterbox rút đi; chữ y -24 và opacity 0 (0.5s); nền scale 1→1.6, origin tại Đốm Sáng trên cây xa; S02 vào bằng opacity và scale 1.1→1 |
| 02→03 | Lia lên | 1.2s easeCinema | `camera.y 0 → -1`; S02 exit y +60svh; S03 enter từ y -60svh; Đốm Sáng bay theo đường cong tới mỏ neo `tree-top` |
| 03→04 | Lia xuống | 1.2s | `camera.y -1 → -0.6`; 3 hộp nhỏ dưới gốc **morph** thành 3 hộp của S04 (`layoutId`) |
| 04→05 | Đổi tiêu cự | 1.3s | `focus 1 → 0.3`; S04 scale 0.94 và mờ; phong bì trượt lên bằng springGentle; Đốm Sáng rơi vào mỏ neo `seal` |
| 05→06 | Lia lên trời | 1.6s | `camera.y -0.6 → -2.2`, focus về 1; thư gấp lại và hạ xuống; Đốm Sáng tới mỏ neo `globe` |
| 06→07 | Sao băng quét | 0.6s + 3s | Dải sáng của sao băng phủ màn hình (opacity tối đa 0.35), rồi kéo máy quay ra |
| 07→01 | Về đêm | 1.0s | Letterbox vào, opacity về 0, reset camera về 0 khi màn hình đã tối |

`reduced`: mọi chuyển cảnh là cross-fade 500ms, camera nhảy thẳng tới vị trí mới khi màn hình đã mờ.

---

## 4. Hệ thống Đốm Sáng (`Ember`)

- Một `div` duy nhất `position: fixed` ở z 25, gồm 3 lớp gradient (lõi, quầng trong, quầng ngoài), được di chuyển bằng `x`, `y`, `scale`, `opacity` (MotionValue).
- **Mỏ neo:** mỗi cảnh khai báo `useEmberAnchor('gift-seam', ref, { scale, intensity })`. `EmberController` đo `getBoundingClientRect` của mỏ neo (đo lại khi resize hoặc scroll) và cho Đốm Sáng bay tới.
- **Bay:** theo đường bezier bậc 3, có điểm điều khiển lệch sang một bên (không bao giờ bay thẳng), thời lượng tỷ lệ với khoảng cách (0.6–1.4s). Khi bay ở tier `full`, nó rải 1 hạt bụi sáng mỗi 40ms vào FxCanvas.
- **Trạng thái:** `idle` (trôi Lissajous ±4px, lung linh), `hidden` (opacity 0, ví dụ khi nằm trong hộp quà), `merged` (hòa vào vật thể khác như ngôi sao hay con dấu; lúc này vật thể đó tự phát sáng, Đốm Sáng ẩn), `flying`.
- **Lung linh như nến:** `scale = 1 + 0.03·noise(t·2)`, `opacity = 0.92 + 0.08·noise(t·3 + 10)`.
- Phản hồi khi chạm: "gật" (scale 1 → 1.3 → 0.9 → 1, springPop).

---

## 5. Lớp nền dùng chung

### 5.1 Tuyết nhiều lớp (`SnowCanvas`: lớp xa z10, lớp gần z30)
| Lớp | Bán kính | Rơi (px/s) | Opacity | Ghi chú | Tỷ lệ |
|---|---|---|---|---|---|
| Xa | 0.6–1.4 | 16–32 | 0.3–0.55 | — | 55% |
| Giữa | 1.4–2.6 | 32–58 | 0.55–0.85 | Một số ít là **hero flake** (tinh thể 6 cánh 5–7px, xoay chậm, 1–2 hạt trên màn hình) | 35% |
| Gần | 5–11 | 70–120 | 0.2–0.4 | Sprite nhòe sẵn (bokeh tuyết) | 10% |

- **Chuyển động:** `x += wind·depth + sin(t·freq + phase)·amp`. Gió nền thay đổi rất chậm; cứ **15–25s có một cơn gió giật** (gió tăng rồi giảm trong 2.5s), tuyết lớp gần nghiêng theo.
- **Bắt sáng:** mỗi cảnh khai báo `keyLight = {x, y, radius, warmth}`. Hạt nằm trong bán kính có `alpha × (1 + 0.6·falloff)` và pha sprite ấm (2 sprite: lạnh và ấm, blend theo falloff). Chi phí: một phép tính khoảng cách mỗi hạt.
- **Dạt theo ngón tay:** `pointerdown` và `pointermove` (khi đang chạm) đẩy các hạt trong bán kính 90px ra xa, lực giảm dần trong 0.6s. Không chặn chạm của nội dung (listener passive đặt trên `window`).
- **Mật độ theo cảnh:** S01 0.7 · S02 0.45 · S03 0.55 → 1.0 · S04 0.7 · S05 0.25 · S06 0.6 → 0.08 (nhịp thở) · S07 1.2. Mọi thay đổi được nội suy trong 1.5s.
- **Kỹ thuật:** sprite render sẵn vào offscreen canvas, `drawImage`; mảng `Float32Array` cho vị trí và vận tốc (không tạo object mới mỗi frame); hạt rơi khỏi khung thì quay vòng lên trên.

### 5.2 Bokeh
Trong canvas xa. 20–80px, gold, cream và một ít berry, opacity 0.05–0.16. Trôi 2–6px/s, "thở". Màu và mật độ ăn theo color script của cảnh.

### 5.3 Sky backdrop
Lớp DOM có gradient bằng CSS var (`--sky-top`, `--sky-bottom`, `--horizon-warmth`, nội suy bằng `@property`, 1.5s). Ngân hà và trăng là ảnh tĩnh (SVG hoặc WebP nhỏ được sinh sẵn). Sao trời là canvas riêng của lớp nền, chỉ vẽ khi `camera.y ≤ -1.5` hoặc ở S01 (độ đậm thấp).

### 5.4 FX canvas (z 40)
API:
```ts
fx.rise({ x, y, count, palette, spread, life })        // hạt bay lên chậm (mở quà)
fx.confetti({ x, y, count, bounds })                    // kim tuyến trong vùng giới hạn (thẻ #1)
fx.trail(path, opts)                                    // vệt sáng (sao, Đốm Sáng)
fx.shootingStar({ from, to, duration, tail })
fx.dust({ x, y, count })                                // bụi sáng rơi
fx.tapSparkle(x, y)                                     // 6–8 hạt khi chạm nút
```
Object pool tối đa 300 hạt; `globalCompositeOperation = 'lighter'` cho hạt sáng; khi không còn hạt nào thì **dừng rAF**.

### 5.5 Atmosphere
Vignette (độ đậm theo light rig), grain (tier full), lớp sáng toàn màn hình `flash(opacity ≤ 0.35, color)`.

---

## 6. Animation vật thể

### 6.1 Hộp quà (S02)
- **Idle:** `scale [1, 1.012, 1]` 4s; `seam-light` opacity 0.3↔0.7; vệt satin là `linearGradient` có `gradientTransform` được animate, chạy mỗi 5s; mỗi 3s một hạt sáng rò ra từ khe.
- **Mở:** theo bảng trong STORYBOARD. Cài đặt bằng một `timeline` (Motion `animate` với mảng segment có `at`), nhờ vậy cả chuỗi tua nhanh được bằng `.time = duration`.
  - Cởi nơ: `bow-loop-l/r` scale 1→0.4, rotate ±35°, x ±40, opacity→0 (0.5s, easeSoftIn); `ribbon-lid` dùng mask trượt xuống.
  - Rò sáng: `seam-light` opacity 1 với stroke dày lên; `god-rays` (4–5 path tam giác mảnh, fill gradient) scaleY 0→1, rotate xòe ±12°.
  - Nắp: giai đoạn 1 `y -50, rotate -14` (easeLift 0.45s); giai đoạn 2 trượt xuống bên phải và **nằm trên tuyết phía trước bên phải hộp**: `x +118, y +162, rotate -2` (0.6s, có nảy nhẹ khi chạm tuyết), kèm bóng nắp hiện ra. *(Chỉnh lúc P3: tư thế cũ `x +110, y +90, rotate 22` khi render thật làm nắp cắt chéo ngang mặt trước hộp như một tấm ván.)*
  - Cột sáng: path hình nón trong SVG, gradient vàng ấm→trong suốt, mép mềm bằng mask gradient ngang, `scaleY 0→1`, origin bottom. Bên trong có 5 tia **đung đưa ±7° (9s)**. *(Chỉnh lúc P3: tia xoay 360° quét cả xuống dưới miệng hộp, trông như hiệu ứng "mở rương game".)*
  - Ánh lóe: lớp sáng tỏa tròn từ miệng hộp (`flash({ origin })`), không phủ đều màn hình, vì phủ đều làm nền xanh đêm ngả xám.
  - Camera: wrapper scale 1→1.06 (0.9–1.6s).
- **Tua nhanh:** chạm lần 2 thì nhảy tới t = 2.0s (Đốm Sáng đã nổi lên) rồi đi tiếp bình thường, để người nhận không bỏ lỡ khoảnh khắc "món quà".

### 6.2 Cây thông (S03)
- **Dựng hình:** sinh bằng code **có seed cố định** (`mulberry32(2026)`), chạy một lần lúc module load. Server và client cho cùng kết quả nên không hydration mismatch. Kết quả là chuỗi path tĩnh, chỉ cần memo.
- **Dây đèn xoắn ốc:** path tham số `x = cx + r(y)·sin(θ)`, `θ` tăng theo y. Đoạn có `cos θ < 0` (nằm phía sau) được vẽ trước lớp cành trước và mờ 40%. Tọa độ bóng đèn được tính một lần theo `getPointAtLength` (hoặc theo công thức tham số, không cần DOM).
- **Đèn (đã chỉnh lúc P4):** bóng đèn sáng được vẽ trên **2 canvas** (sau và trước tán lá), tán lá là SVG tĩnh không bao giờ vẽ lại. Ánh loang của đèn lên lá nằm trên 1 canvas tĩnh, chỉ vẽ trong lúc thắp. Khi đèn đã "sống", vòng vẽ chạy 30 lần/giây. Thiết kế ban đầu bên dưới được giữ để tham khảo: mỗi bóng là `<circle>` lõi cộng `<use>` sprite quầng chung. Độ sáng của bóng = `lit(i) · (0.78 + 0.22·sin(t·1.4 - s_i·6))`, trong đó `s_i` là vị trí bóng dọc dây (0..1). Kết quả là **sóng sáng chảy từ trên xuống**. Một rAF duy nhất ghi CSS var `--b{i}` (hoặc đặt opacity trực tiếp qua ref); không tạo 40 animation riêng.
- **Thắp sáng:** biến `progress` 0→1 (1.9s, easeCinema) là vị trí "đầu sáng" trên dây. Bóng `i` bật khi `s_i < progress` (nảy scale 0.6→1.25→1). Quả châu `j` được chiếu sáng theo khoảng cách tới đầu sáng. Viền lá cross-fade từ moon sang gold theo `progress`.
- **Ngôi sao:** 8 tia; `scale 0.6→1`; quầng; 2 tia mảnh dài xoay 360° trong 30s.
- **Quả châu đung đưa:** `rotate` quanh móc treo bằng springPendulum với vận tốc đầu ±18°/s. Quả châu tim: thêm `fx.dust` 10 hạt và hợp âm.
- **Ánh hắt mặt tuyết:** elip gradient, opacity 0 → 0.6, scale 0.6 → 1.

### 6.3 Ba hộp và thẻ quà (S04)
- **Thẻ quà treo:** gốc xoay ở đầu sợi dây (ngoài khung phía trên). Thả xuống: `y -120% → 0` cùng `rotate` bắt đầu ở 8° và dao động tắt dần (springPendulum). Thẻ cũ: `y → -120%` 0.5s easeSoftIn.
- **#1 Vui vẻ:** nắp `y -60, rotate 25` (springPop) rồi rơi lệch; `fx.confetti` 24 mảnh trong `bounds` là vùng 160×160 quanh hộp; thẻ dùng springPop (nảy nhiều).
- **#2 Ước mơ:** ruy băng rút đi; 4 mặt hộp `rotateX` hoặc `rotateY` ±70° như cánh hoa (dùng `scaleY` để giả 3D trên SVG, không cần 3D thật); sao nhỏ bay theo bezier 0.9s cùng `fx.trail`; khi sao đáp xuống góc thẻ thì chữ sáng lên từng từ (stagger 90ms, opacity 0.25→1 và color cream→ink).
- **#3 Ấm áp:** nắp tròn `rotate 20` rồi `y -40` (springGentle, chậm); bông tuyết SVG `y -40% → vị trí thẻ` trong 1.8s, rotate 0→90°, scale 1→1.5; chạm thẻ thì bông tuyết `opacity → 0` và `fx.rise` 20 hạt ấm; thẻ có quầng sáng phía sau opacity 0→0.6; `snow.setTimeScale(0.7)` trong 3s.
- **Hoàn tất:** 3 thẻ thu nhỏ (scale 0.42) và treo thành hàng (stagger 120ms); 3 hộp tỏa sáng đồng loạt (opacity của glow bên trong 0.3→1→0.5).

### 6.4 Phong bì và thư (S05)
- **Cấu trúc DOM** (không dùng `<g>` cho phần có 3D, vì Safari không ổn định): `envelope` (div, `perspective: 1000px`) chứa `back` (svg), `letter` (div), `pocket` (svg, phía trước thư), `flap` (div, `transform-style: preserve-3d`, có 2 mặt `front` và `inner` với `backface-visibility: hidden`), `seal` (div).
- **Con dấu:** `scale 1→1.08` và shadow lớn dần (0.2s) → `y -60, x +70, rotate 12` (easeLift 0.6s) → đứng chờ. Lúc 2.7s bay về góc thư (bezier 0.5s) với `scale 0.7`.
- **Nắp:** `rotateX 0→180` (0.7s, easeCinema), `transform-origin: top`. Độ cong giấy: phần tử con `scaleY` 1→1.04→1 trong lúc lật. Bóng nắp trên thư: gradient opacity 0.4→0 đồng bộ với góc lật.
- **Thư trượt:** `y 0 → -58%`, `rotate 0→1.5` (easeLift 0.8s); `z-index` của thư nhảy lên trên `pocket` ở cuối giai đoạn.
- **Mở gấp ba:** thư gồm 3 panel. Panel trên `rotateX 180→0` (origin bottom), panel dưới `rotateX -180→0` (origin top), mỗi panel 0.45s, nối tiếp nhau. Bóng nếp: gradient trên nếp, opacity 0.5→0.12 (giữ lại một chút, như nếp giấy thật).
- **Viết tay:** xem §7.3. Chữ ký: SVG path gạch đuôi `stroke-dashoffset` length→0 trong 0.8s.

### 6.5 Quả cầu tuyết và sao băng (S06)
- Tuyết trong cầu: canvas nhỏ (clip tròn, khoảng 40 hạt), **chỉ tồn tại ở S06 và S07** và được hủy khi rời cảnh.
- Lắc: `rotate [0,-6,5,-3,0]` 0.9s; hạt nhận vận tốc đi lên ngẫu nhiên; trọng lực nhỏ, lực cản cao (lắng trong khoảng 6s).
- Vòng nhịp thở: hai vòng (stroke gold 1px và một lớp glow), `scale 1↔1.18`, `opacity 0.25↔0.6`, 8s/chu kỳ (easeBreath). Ở `reduced`: chỉ đổi opacity.
- Sao băng: đầu là sprite sáng; đuôi là gradient dọc theo hướng bay, dài 220px (chính) hoặc 120px (phụ); quỹ đạo bezier hơi cong; khi kết thúc, đuôi co lại trong 300ms; để lại `fx.dust`.

### 6.6 Finale — kéo máy quay ra (S07)
- **Cấu trúc:** `globe-world` (cảnh thu nhỏ bên trong cầu: cây, quà, mặt tuyết) được clip bởi hình tròn của quả cầu. `globe-shell` (thủy tinh, đế) nằm phía trên. Lớp sky và chữ nằm ngoài.
- **Kéo ra:** wrapper `scale 2.6 → 1`, origin tại tâm cây (3s, easeDolly). Đồng thời: bán kính clip tròn 150% → 100% (lúc đầu clip lớn hơn màn hình nên trông như toàn cảnh, sau đó co lại thành quả cầu); `globe-shell` opacity 0 → 1 (từ 1.6s); bầu trời ngoài cầu opacity 0 → 1.
- **Chữ:** "Merry Christmas" mask reveal từ dưới lên (mỗi từ 0.8s); "2026" stagger từng chữ số và một vệt sáng `background-position` chạy qua một lần; shimmer gold lặp lại mỗi 7s sau đó.
- **Chạm để lắc:** giống §6.5, có thêm một nốt chuông. Có cooldown 0.6s.
- **Sao băng định kỳ:** 10–16s (full), 20s (lite), không có (reduced).

---

## 7. Chữ

### 7.1 Ba kiểu hiện chữ (không dùng một kiểu cho tất cả)
| Kiểu | Dùng ở đâu | Cách làm |
|---|---|---|
| **Blur rise** | Chỉ tiêu đề S01 | Tách ký tự; opacity, y 0.35em→0, blur 10→0; stagger 50ms |
| **Mask rise** (kiểu chữ trong phim) | Tiêu đề S07, "2026" | Mỗi từ nằm trong một khung `overflow: hidden`; chữ `y 100% → 0`, 0.8s easeCinema |
| **Soft fade** | Câu dẫn, caption | opacity cùng y 10→0, 0.9s |
| **Handwritten** | Thư, thẻ quà, lời nhắn S03, S06 và S07, "Người đẹp ơi!" | Xem §7.3 |

### 7.2 Tiếng Việt
Tách ký tự bằng `Intl.Segmenter('vi', { granularity: 'grapheme' })` để dấu không bị tách khỏi chữ (fallback: tách theo từ). Chuẩn hóa NFC toàn bộ chuỗi trong config.

### 7.3 Handwritten reveal
- Mỗi dòng (được đo sau `document.fonts.ready` bằng Range rects, đo lại khi resize) là một span có `mask-image: linear-gradient(90deg, #000 calc(var(--p) - 6%), transparent var(--p))`.
- `--p` được đăng ký bằng `@property` để animate từ 0% tới 106%. Thời lượng = `max(0.5s, chars / 55)`.
- Một "đầu ngòi" (chấm gold 5px, có quầng) chạy theo `--p` ở tier full.
- Fallback khi không có `@property`: `clip-path: inset(0 100% 0 0) → inset(0 0 0 0)`. Khi không đo được dòng: reveal theo đoạn.
- Chữ đang chờ hiện vẫn có trong DOM (dùng `aria-hidden` trên span hiệu ứng, cộng bản text đầy đủ trong `sr-only`), nên screen reader đọc được.

---

## 8. Âm thanh và chuyển động

### 8.1 Hộp nhạc tổng hợp (phương án C)
- **Giai điệu:** *Silent Night (Stille Nacht)*, Franz Xaver Gruber, 1818. **Thuộc phạm vi công cộng.** Bản phối hộp nhạc do chúng ta tự viết dưới dạng dữ liệu nốt trong code, nên không dùng bản thu hay bản phối của ai khác.
- **Lý do chọn:** nhịp 3/4 chậm, ru, lãng mạn mà không sến; hợp với âm sắc hộp nhạc; người nghe nhận ra ngay nhưng không ồn ào như *Jingle Bells*.
- **Thông số:** Sol trưởng (G major), khoảng 58 BPM. Một vòng 24 ô nhịp, khoảng 75s.
  - Vòng 1: giai điệu đơn, âm vực cao.
  - Vòng 2: giai điệu cộng bè quãng 3 và bass mỗi ô nhịp.
  - Vòng 3: lên một quãng tám, thưa nốt hơn.
  - Sau đó lặp lại từ vòng 2. Cuối mỗi vòng có ritardando nhẹ như hộp nhạc sắp hết dây cót.
- **Âm sắc:** mỗi nốt gồm các partial không hòa âm của "lưỡi thép" hộp nhạc, tỷ lệ tần số `[1, 2.76, 5.40, 8.93]`, biên độ `[1, 0.35, 0.12, 0.05]`, attack 2ms, decay hàm mũ 1.2–2.4s (nốt thấp ngân lâu hơn). Thêm một tiếng "tách" nhỏ ở attack (noise 8ms, lọc high-pass) để có cảm giác cơ học. Mỗi nốt lệch thời gian ngẫu nhiên ±8ms và lệch cường độ ±10%, để nghe như hộp nhạc thật.
- **Không gian:** `ConvolverNode` với impulse response sinh bằng code (noise phân rã hàm mũ 2.4s, stereo), wet 25%.
- **Bộ lập lịch:** lookahead scheduler (`setTimeout` 25ms, lên lịch trước 120ms theo `audioContext.currentTime`). Không bị lệch nhịp khi main thread bận.

### 8.2 Lớp nhạc theo cảnh
| Scene | Gain | Lớp |
|---|---|---|
| 01 | — | Chưa phát |
| 02 | 0 → 0.55 (fade 2.5s) | Giai điệu |
| 03 sau khi thắp | 0.65 | + bè quãng 3 + bass |
| 04 | 0.65 | như trên |
| 05 | 0.45 | Chỉ giai điệu, thưa (nhường chỗ cho việc đọc) |
| 06 | 0.35 | Chỉ giai điệu |
| 06 sau khi ước | 0.7 | Đầy đủ |
| 07 | 0.7 | Đầy đủ + pad ngân rất nhỏ (sine + lowpass) |

### 8.3 Tiếng chuông, đúng gam
Mọi tiếng chuông dùng **nốt thuộc gam Sol trưởng ngũ cung** (G A B D E), nên luôn hòa với nhạc nền. Chuông được **lượng tử hóa nhẹ** vào nhịp gần nhất (trong cửa sổ ≤ 80ms) để khớp nhịp mà vẫn không thấy trễ.

| Sự kiện | Âm |
|---|---|
| Nhấn nút | Một nốt rất nhỏ (D6) |
| Mở quà (3 nhịp) | G5 → B5 → hợp âm G-B-D |
| Sao bừng sáng | Arpeggio G-B-D-G đi lên |
| Quả châu | Nốt theo độ cao vị trí trên cây |
| Quả châu tim | Hợp âm Em-G |
| Bóc sáp | "Tách" (noise lọc band-pass) |
| Sao băng | Glissando chuông đi xuống, ngân dài |
| Lắc quả cầu | Hai nốt ngẫu nhiên trong gam |

### 8.4 Chính sách
- **Đã chốt:** công tắc ở S01 **mặc định tắt**; tắt nghĩa là im lặng hoàn toàn, không nhạc nền và không chuông.
- `AudioContext` chỉ được tạo trong handler của một thao tác chạm, và **chỉ khi âm thanh đang bật** (bấm "Khám phá món quà" khi công tắc bật, hoặc bấm nút âm thanh ở góc sau đó).
- Nút ở góc là một công tắc "âm thanh" duy nhất, điều khiển cả nhạc nền lẫn chuông.
- Ẩn tab: fade về 0 trong 300ms và `suspend()`; quay lại thì `resume()` và fade-in.

---

## 9. Micro-interactions

| Phần tử | Tương tác | Phản hồi |
|---|---|---|
| Nút | chạm | scale 0.96, viền sáng, `tapSparkle`, nốt D6 |
| Bất kỳ đâu | chạm hoặc vuốt | tuyết dạt ra theo ngón tay |
| Hộp quà (idle) | — | khe sáng thở |
| Cây (trước khi thắp) | chạm thân | rung, rơi tuyết |
| Quả châu (sau khi thắp) | chạm | đung đưa, ting đúng gam |
| Thẻ quà | chạm | đung đưa lại |
| Phong bì (idle) | — | đung đưa rất nhẹ, con dấu thở |
| Quả cầu (S07) | chạm | lắc, tuyết xoáy, nốt nhạc |
| Desktop: vật thể chính | hover | nghiêng ±4° theo con trỏ, glow +10% |
| Haptic (Android) | mở quà, thắp sao, bóc sáp, ước | `navigator.vibrate(10)` |

---

## 10. Quy tắc riêng cho iPhone

- `touch-action: manipulation` (bỏ độ trễ double-tap zoom); `overscroll-behavior: none` trên `html` và `body` (không kéo nảy làm lộ nền trắng); `background` của `html` là night-deep.
- `-webkit-tap-highlight-color: transparent`; `-webkit-touch-callout: none` và `user-select: none` trên vật thể tương tác (giữ lâu không bật menu). Riêng chữ trong thư vẫn cho phép chọn.
- `viewport-fit=cover`, `themeColor: #081525`, nên thanh trạng thái hòa vào nền.
- Chiều cao: `100svh` cho bố cục (ổn định khi thanh địa chỉ co giãn); canvas dùng `100lvh` để không lộ mép khi thanh địa chỉ thu lại.
- Canvas: tránh kích thước quá giới hạn bộ nhớ canvas của iOS (tổng diện tích × DPR²). Có 3 canvas toàn màn hình và mỗi canvas ở DPR 2 là chấp nhận được; nếu `innerWidth × innerHeight × dpr² > 5M` thì hạ DPR.
- **Không** dùng `backdrop-filter`, `filter` trên phần tử lớn đang animate, hay `mix-blend-mode` trên lớp toàn màn hình (Safari rất chậm). Hiệu ứng "lighter" chỉ dùng bên trong canvas.
- `will-change: transform` chỉ được gắn trong lúc animate và gỡ ra sau đó (iOS giới hạn bộ nhớ layer).
- Trình duyệt in-app (Messenger, Zalo): giả định chiều cao nhỏ hơn và không có `@property` cho chắc; luôn có fallback.

---

## 11. Không chặn người dùng

1. Chạm vào nền trong khi chữ đang hiện: hiện hết chữ của cảnh đó.
2. Chạm lần 2 trong chuỗi dài: tua tới "khoảnh khắc chính" (mở quà → Đốm Sáng nổi lên; thắp cây → đèn sáng hết; mở thư → thư đã mở, chữ bắt đầu hiện).
3. Không khóa nút vì animation trang trí. Chỉ chặn double-advance (`transitioning` + debounce 400ms).
4. Chỉ animate transform, opacity và (có giới hạn) filter, nên không có layout shift.

## 12. Dọn dẹp

`useRafLoop(cb, active)` · `useTimeline()` (gom và hủy toàn bộ timeout hoặc animation khi unmount hoặc tua) · `visibilitychange` dừng mọi rAF và audio · `ResizeObserver` disconnect · canvas của quả cầu tuyết được hủy khi rời S07 hoặc S06 · Motion `animate()` imperative phải `.stop()` trong cleanup · `AudioEngine.dispose()` khi unmount gốc.

## 13. Fallback

| Thiếu | Fallback |
|---|---|
| Canvas 2D | 20 div tuyết dùng CSS keyframes, không có FX |
| `@property` | Handwritten dùng `clip-path`; gradient trời đổi bằng cross-fade 2 lớp |
| `mask-image` | Fade theo dòng |
| 3D transform hoạt động kém | Tier `reduced` cho phong bì (fade) |
| Web Audio | Im lặng hoàn toàn, ẩn nút nhạc; trải nghiệm vẫn đầy đủ |
| `Intl.Segmenter` | Tách theo từ |
| JS tắt | `<noscript>`: một trang tĩnh gồm tiêu đề, lời chúc, thư và lời kết |
