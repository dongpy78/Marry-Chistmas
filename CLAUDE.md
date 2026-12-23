# CLAUDE.md — A Little Christmas for You

Tài liệu này là "luật chơi" cho mọi phiên làm việc trên dự án. Đọc hết trước khi sửa code.

## 1. Dự án là gì

Một website Giáng sinh tương tác, một trang, gồm 7 phân cảnh (và màn đếm ngược Scene 00 đứng trước, khóa tới 25/12/2026 00:00 giờ Việt Nam), làm quà tặng cho một người cụ thể.
Không thương mại, không thu thập dữ liệu. Backend duy nhất là `GET /api/time` (trả giờ máy chủ cho màn đếm ngược, không nhận dữ liệu). Chi tiết: `docs/PROJECT_BRIEF.md`.

Bộ tài liệu:

| File | Nội dung |
|---|---|
| `docs/PROJECT_BRIEF.md` | Mục tiêu, phạm vi, nguyên tắc |
| `docs/DESIGN_SYSTEM.md` | Màu, font, khoảng cách, glow, component |
| `docs/STORYBOARD.md` | Kịch bản và bố cục 7 phân cảnh |
| `docs/ANIMATION_SPEC.md` | Thời lượng, easing, particle, reduced-motion |
| `docs/IMPLEMENTATION_PLAN.md` | Kiến trúc, cấu trúc thư mục, các giai đoạn |
| `docs/ASSET_LIST.md` | Font, âm thanh, hình ảnh, trạng thái từng thứ |
| `docs/QA_CHECKLIST.md` | Tiêu chí nghiệm thu |
| `docs/PROGRESS.md` | Nhật ký tiến độ, quyết định kỹ thuật, lỗi đã sửa, kết quả kiểm thử |
| `docs/CREATIVE_REVIEW.md` | Đánh giá sáng tạo bản P7 (điểm, bằng chứng, đề xuất C/H/M/L) |
| `docs/VISUAL_POLISH_REPORT.md` | P8: đã sửa gì, ảnh trước/sau, số đo, điểm mới |
| `docs/COUNTDOWN.md` | Scene 00: màn đếm ngược trước 7 cảnh, giờ máy chủ, cách kiểm thử, kết quả |

## 2. Trạng thái hiện tại

- Giai đoạn 1 (tài liệu): XONG. Thiết kế **v2 đã được chủ dự án duyệt** (21/12/2026).
- P0–P8 xong, chủ dự án đã hài lòng. P10: đã kiểm tra production cuối cùng và viết `README.md` (hướng dẫn tự push GitHub và tự deploy Vercel). **Chủ dự án tự push và tự deploy.** P11: thêm Scene 00 Countdown (`docs/COUNTDOWN.md`), chủ dự án đã duyệt 23/12/2026. P9 (QA iPhone thật) chưa làm. Bản P7 khôi phục được bằng `git checkout p7-checkpoint`.
- **Không bao giờ tự deploy công khai** (Vercel hay nơi nào khác). Chỉ chạy local, trừ khi được yêu cầu rõ ràng.

### Quyết định đã chốt
- Ý tưởng xuyên suốt: **Đốm Sáng** (`Ember`) và **máy quay liên tục** (xem `DESIGN_SYSTEM.md` §1, `ANIMATION_SPEC.md` §3–4).
- Nhạc nền: **hộp nhạc tổng hợp bằng Web Audio**, giai điệu *Silent Night* (Gruber 1818, thuộc phạm vi công cộng), bản phối tự viết. Không dùng file nhạc ngoài.
- Công tắc âm thanh ở S01 **mặc định tắt**; người nhận phải chủ động bật. Tắt = **im lặng hoàn toàn** (cả chuông).
- Chữ ký thư: **"Anh"**. Câu chữ cuối cùng: bảng §0 trong `STORYBOARD.md`.
- Ảnh cá nhân: chưa dùng; `photos: []` trong config, giao diện tự ẩn.
- Nếu trễ tiến độ: **giữ ý tưởng, cắt chi tiết** theo thứ tự cắt trong `IMPLEMENTATION_PLAN.md` §7.

## 3. Công nghệ

- Next.js (App Router) + TypeScript (`strict: true`)
- Tailwind CSS v4 (design token khai báo bằng `@theme` trong `globals.css`)
- `motion` (Motion for React, import từ `motion/react`) cho animation của DOM và SVG
- Canvas 2D API cho tuyết, bokeh, tia lấp lánh, sao băng
- Web Audio API cho nhạc nền và tiếng chuông
- `lucide-react` cho icon (chỉ dùng nút nhạc và nút xem lại)
- `next/font/google` (font được tải và tự host lúc build, không gọi CDN lúc chạy)
- **Không dùng GSAP.** Motion đã đủ. Chỉ thêm GSAP khi có một hiệu ứng cụ thể mà Motion không làm được, và phải ghi lý do vào đây.
- Không dùng Three.js/WebGL. Chiều sâu được tạo bằng nhiều lớp 2D để giữ dung lượng nhỏ và chạy ổn trên Safari.

## 4. Kiến trúc (tóm tắt)

- **Chỉ có một route `/`.** Các phân cảnh là các trạng thái của một state machine, không phải các trang riêng.
  Nhờ vậy nhạc phát liên tục, chuyển cảnh mượt, và không phải tải lại trang.
- `ExperienceProvider` (React context + `useReducer`) giữ: `scene`, `audioEnabled`, `motionTier`, `treeLit`, `wishesOpened`, `letterOpened`.
- `SceneStage` bọc phân cảnh trong `AnimatePresence` (**không dùng `mode="wait"`**). Cảnh cũ và cảnh mới **chồng lên nhau** trong lúc chuyển, nên không có khung hình trống.
- **World Camera** (`src/lib/camera/`): store dùng `MotionValue` (`x, y, scale, focus`) nằm ngoài React state. Lớp nền và tuyết đọc camera để tạo parallax.
- Các lớp dùng chung, **không bao giờ unmount**: `SkyBackdrop`, `SnowCanvas` (xa, gần), `Ember` (Đốm Sáng), `FxCanvas`, `Atmosphere`, `Letterbox`, HUD.
  Mỗi phân cảnh chỉ "ra lệnh" cho các lớp này (đổi mật độ tuyết, đặt key light, khai báo mỏ neo cho Đốm Sáng bằng `useEmberAnchor`, gọi hiệu ứng FX). Ngoại lệ duy nhất có canvas riêng là tuyết bên trong quả cầu tuyết (S06, S07).
- **Scene 00 (đếm ngược)** là một cổng đứng trước `SceneStage`, không thuộc state machine 7 cảnh: `useUnlockGate()` trong `src/lib/countdown/clock.ts` (pending → locked → open, một chiều). Mốc mở quà là `countdown.unlockAt` trong config. Tham số `?countdown=` chỉ chạy ở dev.
- Toàn bộ nội dung cá nhân nằm trong **`src/config/gift.config.ts`**. Đây là nguồn duy nhất.

Chi tiết: `docs/IMPLEMENTATION_PLAN.md`.

## 5. Quy tắc bắt buộc

### Nội dung
- **Không hard-code chữ cá nhân trong component.** Mọi câu chữ hiển thị đều đọc từ `gift.config.ts`.
- **Không bịa tên, ảnh, kỷ niệm hay chi tiết cá nhân.** Trường nào chủ dự án chưa cung cấp thì để rỗng hoặc dùng giá trị mặc định trung tính có trong prompt gốc ("người đẹp", "Anh", "em").
- Tiếng Việt phải có dấu đầy đủ, chuẩn Unicode NFC. Không dùng chữ không dấu.

### Code
- Component nào dùng `window`, canvas, audio hoặc `Math.random()` thì phải là client component và chỉ chạy logic đó trong `useEffect`. Không gọi `Math.random()` hay `Date` trong lúc render, để tránh lỗi hydration.
- Mọi `requestAnimationFrame`, `setTimeout`, `setInterval`, event listener, `AudioContext` và `ResizeObserver` đều phải được dọn dẹp trong hàm cleanup.
- Canvas: giới hạn DPR (tối đa 2, máy yếu 1.5), dừng vẽ khi `document.hidden`, đổi kích thước bằng `ResizeObserver`.
- Animation chỉ thay đổi `transform`, `opacity` và `filter` (hạn chế dùng filter). Không animate `width`, `height`, `top`, `left` hay `box-shadow` trong vòng lặp.
- Không dùng `backdrop-filter` trên vùng lớn (Safari bị giật). Nếu cần hiệu ứng kính mờ, dùng nền bán trong suốt và đổ bóng.
- Chiều cao màn hình: dùng `100svh`/`100dvh`, có fallback `100vh`. Không dùng `100vh` một mình.
- Safe area: `env(safe-area-inset-*)` cho các nút cố định; trong `viewport` đặt `viewportFit: "cover"`.
- Không có horizontal overflow. `html, body { overflow-x: clip }` chỉ là lưới an toàn cuối cùng; nguyên nhân gốc phải được sửa.
- Tôn trọng `prefers-reduced-motion` thông qua hook `useMotionTier()`. Không component nào được đọc media query trực tiếp.
- Không có `console.log` trong code đã hoàn thiện, không có console error hoặc warning.
- Icon lấy từ `lucide-react`. Emoji không dùng làm thành phần giao diện.

### Quyền riêng tư
- Không analytics, pixel hay tracking, không gửi request ra ngoài lúc chạy.
- Không form, không ô nhập liệu, không lưu điều ước.
- Có `noindex, nofollow` (metadata, header `X-Robots-Tag` và `robots.txt`).
- `sessionStorage` chỉ được dùng để nhớ phân cảnh đang xem khi người nhận lỡ tải lại trang. Không lưu gì khác.

### Tài nguyên
- Chỉ dùng tài nguyên nằm trong `public/` hoặc font tự host. Không hotlink.
- Âm thanh phải có giấy phép hợp lệ hoặc do chủ dự án cung cấp. Ghi nguồn và giấy phép vào `docs/ASSET_LIST.md`.
- Ảnh dùng WebP/AVIF qua `next/image`.
- Website phải chạy đầy đủ khi không có file nhạc nào.

## 6. Lệnh thường dùng (sau khi scaffold)

```bash
npm run dev        # chạy local
npm run build      # build production, phải không có lỗi
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

Trước khi báo "xong": chạy `typecheck`, `lint`, `build`, rồi đối chiếu với `docs/QA_CHECKLIST.md`.

## 7. Phong cách làm việc

- Trao đổi với chủ dự án bằng tiếng Việt.
- Khi phải chọn giữa thẩm mỹ và hiệu năng trên mobile, ưu tiên mobile (iPhone Safari là thiết bị chính).
- Nếu một hiệu ứng không phục vụ cảm xúc của phân cảnh thì bỏ.
- Muốn thay đổi kịch bản hoặc thêm phân cảnh: hỏi chủ dự án trước.
