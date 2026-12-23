# Scene 00 — The Christmas Countdown

Màn đếm ngược "Món quà bí mật" đứng trước 7 phân cảnh. Trước giờ mở quà, người nhận chỉ thấy màn này. Đúng giờ mở quà, trang tự mở khóa và đưa người nhận vào S01: không cần tải lại, không mật khẩu.

## 1. Cấu hình

Mọi thứ nằm trong `src/config/gift.config.ts`, khối `countdown`:

| Trường | Giá trị hiện tại | Ghi chú |
|---|---|---|
| `enabled` | `true` | Đặt `false` để bỏ hẳn màn đếm ngược (website vào thẳng S01) |
| `unlockAt` | `"2026-12-25T00:00:00+07:00"` | Mốc tuyệt đối, ISO 8601, **bắt buộc có múi giờ** (schema kiểm tra) |
| `dateLabel` | `"25.12.2026 • 00:00"` | Chữ hiển thị; sửa cùng lúc với `unlockAt` |
| `eyebrow`, `title`, `subtitle` | "A Little Christmas for You", "Một món quà nhỏ dành cho em...", "Nhưng chưa đến lúc mở đâu, người đẹp ơi!" | |
| `units` | Ngày / Giờ / Phút / Giây | |
| `secret`, `note` | "Món quà đang được giữ bí mật", "Hẹn em vào khoảnh khắc Giáng sinh nhé!" | |
| `teasers` | 4 câu khi chạm hộp | Chọn ngẫu nhiên, không lặp câu vừa hiện |
| `unlockedTitle`, `unlockedLine` | "Merry Christmas, người đẹp!", "Đã đến lúc mở món quà của em rồi..." | |
| `giftLabel` | "Hộp quà bí mật" | Nhãn cho trình đọc màn hình |

Không component nào hard-code mốc thời gian hay câu chữ.

## 2. Kiến trúc

| File | Vai trò |
|---|---|
| `src/lib/countdown/clock.ts` | Giờ tin cậy, đồng bộ giờ máy chủ, "cổng" mở quà (`useUnlockGate`) |
| `src/app/api/time/route.ts` | `GET /api/time` → `{ now }`, cùng origin, `no-store` (cả CDN của Vercel) |
| `src/experience/scenes/Scene00Countdown.tsx` | Màn đếm ngược, tương tác chạm hộp, khoảnh khắc mở khóa |
| `src/components/art/Padlock.tsx` | Ổ khóa vàng (SVG), càng khóa mở theo `MotionValue` |
| `src/components/art/GiftBox.tsx` | Thêm prop `tone="burgundy"`; mặc định `"red"` nên S02 không đổi |
| `src/experience/Experience.tsx` | `pending` → không vẽ gì; `locked` → Scene 00; `open` → `SceneStage` (7 cảnh như cũ) |
| `src/experience/ExperienceProvider.tsx` | Chờ cổng quyết định rồi mới khôi phục cảnh từ `sessionStorage`; nếu vừa qua màn đếm ngược thì luôn bắt đầu từ S01 |

- State machine 7 phân cảnh **không đổi**. Scene 00 là một lớp cổng đứng trước `SceneStage` và dùng lại các lớp chung: SkyBackdrop, tuyết, Ember, FxCanvas, Atmosphere, World Camera.
- **Không lệch hydration, không lộ đồng hồ sau giờ mở quà.** Server và lần render đầu luôn ở trạng thái `pending` (`useSyncExternalStore`), chưa vẽ phân cảnh nào. Cổng chỉ quyết định sau khi có giờ máy chủ (chờ tối đa 1,5 s, quá thì dùng đồng hồ thiết bị). Vì vậy truy cập sau Giáng sinh vào thẳng S01, không có khung hình đếm ngược nào.
- **Cổng đi một chiều:** pending → locked → open, hoặc pending → open. Đã mở thì không khóa lại trong phiên, kể cả khi bấm "Mở lại món quà".
- Code của Scene 00 được tải riêng (dynamic import) và chỉ tải khi cần.

### Cách tính thời gian

```
còn lại = unlockAt − (Date.now() + offset)
offset  = giờ máy chủ + nửa thời gian khứ hồi − giờ thiết bị
```

- Không đếm lùi tích lũy. Mỗi lần cập nhật đều tính lại từ mốc tuyệt đối, nên tab chạy nền, khóa màn hình hay máy ngủ không làm lệch đồng hồ.
- Tính lại ngay khi có `visibilitychange`, `focus`, `pageshow` (kể cả khi quay lại từ bfcache), đồng thời đồng bộ lại giờ máy chủ (giãn cách tối thiểu 10 s, và mỗi 10 phút một lần). Không gọi máy chủ mỗi giây.
- Nhịp cập nhật bám đúng mép giây (`setTimeout` tới lúc giây tiếp theo bắt đầu), số luôn 2 chữ số và không bao giờ âm.
- **Đồng hồ thiết bị sai:** dùng giờ máy chủ, nên vẫn đúng.
- **Máy chủ không trả lời** (mất mạng, bị chặn): dùng đồng hồ thiết bị. Khi đó nếu người dùng chỉnh sai giờ máy thì màn đếm ngược cũng sai theo. Đây là giới hạn chấp nhận được.

### Khoảnh khắc mở khóa

| Thời điểm | Diễn biến |
|---|---|
| 60 s cuối | Ánh sáng rò ra từ khe nắp tăng dần, Đốm Sáng bay nhanh hơn, ổ khóa bắt đầu sáng, không gian ấm dần |
| 10 s cuối | Ô giây nổi bật, ánh sáng tăng theo từng giây, Đốm Sáng bay tới đậu ở ổ khóa, có tiếng tích nhẹ nếu bật âm thanh |
| 0 ms | Đồng hồ dừng ở 00:00:00; Đốm Sáng chạm ổ khóa |
| 250 ms | Tiếng chuông mở khóa (nếu bật); càng khóa bật mở |
| 800 ms | Ổ khóa rơi; ánh vàng lan ra từ hộp; hạt lấp lánh bay lên; chớp sáng nhẹ (đỉnh 0,2) |
| 900 ms | Đồng hồ mờ đi; hiện "Merry Christmas, người đẹp!" rồi "Đã đến lúc mở món quà của em rồi..." |
| 2,3 s | Đốm Sáng bay lên; máy quay đẩy nhẹ vào |
| 4,0 s | Màn đếm ngược mờ đi; máy quay và không khí chuyển sang S01 |
| 5,0 s | Vào S01 |

- Chỉ diễn một lần, và chỉ khi người xem **đang nhìn** màn hình vào lúc đó. Nếu tab đang chạy nền hay máy đang khóa, khi quay lại sẽ mờ nhanh 0,6 s rồi vào S01.
- Nếu đã bật âm thanh ở màn đếm ngược thì nhạc chạy tiếp sang S01. Công tắc tắt nghĩa là im lặng hoàn toàn, không tạo `AudioContext`.
- Khi bật giảm chuyển động (`prefers-reduced-motion`): Đốm Sáng đứng yên, không lắc hộp, khoảnh khắc mở khóa ngắn hơn (×0,6) và chỉ dùng mờ dần.

### Chạm hộp trước giờ

Khi chạm: hộp lắc nhẹ, ổ khóa đung đưa, vài hạt lấp lánh, hiện một câu trong `teasers`. Câu tự mờ đi sau 2,8 s. Không mở được hộp trước giờ qua giao diện. Không có popup.

Lời nhắn nằm trong một khung Grid cố định: mọi câu chồng trong cùng một ô, rộng 100% và căn giữa, nên không lệch ngang, không đẩy các phần bên dưới. Câu cũ mờ hẳn rồi câu mới mới hiện (`AnimatePresence mode="wait"`).

## 3. Đây không phải cơ chế bảo mật

Màn đếm ngược là tính năng trải nghiệm. Nội dung món quà vẫn nằm trong mã trang: người biết kỹ thuật có thể đọc mã nguồn, và trình duyệt tắt JavaScript sẽ thấy phần nội dung `<noscript>`. Mục đích là giữ bất ngờ cho người nhận khi xem bình thường, không phải để chống người cố tình tìm.

## 4. Kiểm thử

### Ở môi trường dev (`npm run dev`)

Chỉ có ở dev, và bị loại khỏi bản production lúc build:

- `/?countdown=30`: còn 30 giây (mỗi lần tải lại là một lượt mới). Có thể dùng `10`, `60`, `3600`, `86400`...
- `/?countdown=open`: coi như đã qua giờ mở quà.

Không cần đổi `unlockAt` chính thức để kiểm thử.

### Bản production

Tham số `?countdown` không có tác dụng (đã kiểm tra: bundle không còn đoạn đọc tham số). Để kiểm thử, giả giờ máy chủ bằng cách chặn `/api/time` (ví dụ Playwright `page.route`), và giả đồng hồ thiết bị bằng `page.clock.setSystemTime`.

### Kết quả (23/12/2026, bản `npm run build` + `next start`)

Môi trường: **Chrome trên Windows, chạy tự động (Playwright) với kích thước giả lập điện thoại**. Chưa kiểm thử trên iPhone Safari, Android Chrome, Messenger hay Zalo bằng công cụ. Chủ dự án đã tự xem bản 30 giây trên máy tính và iPhone qua mạng LAN và xác nhận hài lòng.

| Trường hợp | Kết quả |
|---|---|
| Giờ thật (trước Giáng sinh) | Đếm ngược theo giờ máy chủ, sai số ≤ 1 s |
| Còn 24 giờ, 1 giờ, 1 phút | Đúng số, không tràn ngang |
| Còn 12 s, đang xem, **bật** âm thanh | Diễn đủ khoảnh khắc mở khóa → S01, nhạc chạy tiếp, công tắc S01 đã bật; tải lại thì vào thẳng S01 |
| Như trên, **tắt** âm thanh | Không tạo `AudioContext` |
| Truy cập sau giờ mở quà, rồi tải lại | Không có dù một khung hình đếm ngược (theo dõi DOM bằng MutationObserver) |
| Khôi phục S07 sau khi tải lại, bấm "Mở lại món quà" | Về S01, không hiện đếm ngược |
| Đồng hồ thiết bị nhanh 1 tuần (máy chủ: chưa tới giờ) | Vẫn đếm ngược, đúng số giây |
| Đồng hồ thiết bị chậm (máy chủ: đã qua giờ) | Vào thẳng S01, không lộ đếm ngược |
| Máy chủ không trả lời | Dùng đồng hồ thiết bị (cả trước và sau giờ đều đúng) |
| Tab chạy nền đúng lúc mở khóa | Không diễn khoảnh khắc mở khóa; quay lại thì vào thẳng S01 |
| `?countdown=open&scene=finale` trên production | Bị bỏ qua, vẫn đếm ngược |
| Chạm hộp 12 lần liên tục | Mỗi lúc tối đa 1 lời nhắn, không lỗi |
| Lời nhắn: căn giữa và vị trí | Lệch trục đồng hồ ≤ 0,01 px; không chuyển động theo X; Y chỉ 0–7 px; đồng hồ không xê dịch; mọi câu 1 dòng ở 320 px |
| Kích thước 320×568, 375×667, 390×844, 430×932, 1440×900 | Không tràn ngang; công tắc âm thanh nằm trong khung |
| Giảm chuyển động, mở khóa | Vào S01, không lỗi |
| Hồi quy 7 phân cảnh sau giờ mở quà (390, 320, 1440) | Đi hết S01→S07 và "Mở lại món quà"; không lỗi console, không tràn, không request ra ngoài |
| Console | Không có error hay warning (ngoại trừ lỗi mạng cố ý gây ra khi chặn `/api/time`) |
| Request ra ngoài | 0 |
| `/api/time` | `Cache-Control: no-store, max-age=0`, `CDN-Cache-Control` và `Vercel-CDN-Cache-Control: no-store`, có `X-Robots-Tag` |

Ảnh chụp: `docs/screenshots/countdown/`.
