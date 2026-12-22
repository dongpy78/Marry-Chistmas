# QA Checklist

Đánh dấu `[x]` khi đạt. Mọi mục **[BLOCKER]** phải đạt trước khi bàn giao.

## 1. Thiết bị và trình duyệt

| Thiết bị | Trình duyệt | Ưu tiên |
|---|---|---|
| iPhone (iOS 17/18), 390×844 | Safari | **P0** |
| iPhone SE (2nd/3rd), 375×667 | Safari | **P0** |
| iPhone | Trình duyệt in-app của Messenger, Zalo, Instagram | **P0** |
| Android tầm trung | Chrome | P1 |
| Android | In-app Messenger/Zalo | P1 |
| Desktop | Chrome, Safari, Firefox (bản mới nhất) | P2 |
| iPad | Safari, cả hai chiều xoay | P2 |

Viewport giả lập bắt buộc: **320×568**, 360×800, 375×667, 390×844, 430×932, 768×1024, 1280×800, 1920×1080.

## 2. Trải nghiệm và nội dung

- [ ] [BLOCKER] Đi trọn 7 phân cảnh không bị kẹt, ở cả 3 tier (`full`, `lite`, `reduced`)
- [ ] [BLOCKER] Mọi chữ hiển thị đúng từng ký tự so với `gift.config.ts`, đúng dấu tiếng Việt ở cả 3 font (kiểm tra kỹ: ặ ẫ ỡ ự ữ ỷ ẽ ơ ư)
- [ ] [BLOCKER] Sửa một câu trong config thì giao diện thay đổi theo; không có chữ cá nhân nào hard-code (grep các câu trong brief trong `src/` chỉ ra `gift.config.ts`)
- [ ] Trường rỗng (signature, wish.after, wishes.title) thì ẩn gọn, không để lại khoảng trống lạ
- [ ] Scene 04 mở được theo mọi thứ tự; chạm lại hộp đã mở thì xem lại lời chúc
- [ ] Scene 05: thư dài cuộn được bên trong tờ giấy; tự cuộn dừng khi người nhận cuộn tay
- [ ] Scene 06: không có ô nhập; nút hiện sớm nhất 1.5s, muộn nhất 4s
- [ ] Scene 07: "Mở lại món quà" reset toàn bộ state (cây tắt, hộp đóng, thư đóng, Đốm Sáng về cây xa) và giữ lựa chọn âm thanh
- [ ] [BLOCKER] Đốm Sáng không bị kẹt, lạc vị trí hay biến mất sai lúc ở mọi lần chuyển cảnh, kể cả khi xoay máy hoặc resize giữa chừng
- [ ] [BLOCKER] Trong lúc chuyển cảnh không có khung hình trống (cảnh cũ và mới chồng nhau)
- [ ] Con dấu sáp được nhấc ra **nguyên vẹn**, không có frame nào trông như bị vỡ
- [ ] Thẻ quà ở S04 đọc được trọn câu ở 320px, không bị cắt chữ
- [ ] S07: kéo máy quay ra mượt trên iPhone (không giật khi clip tròn co lại); quả cầu lắc được nhiều lần liên tiếp, không kẹt trạng thái
- [ ] Quả châu tim phản hồi khi chạm (nếu chưa bị cắt theo danh sách cắt)
- [ ] Mỗi câu dẫn khớp với bảng §0 trong `STORYBOARD.md`; chữ ký "Anh" hiển thị
- [ ] Reload giữa chừng thì quay lại đúng phân cảnh, không tự phát nhạc
- [ ] Người lần đầu dùng luôn biết phải chạm vào đâu (gợi ý chạm xuất hiện sau 2.5s)
- [ ] Không có chuỗi animation nào bắt chờ quá 3s mà không tua được bằng cách chạm
- [ ] Bấm liên tục, double-tap: không nhảy 2 phân cảnh, không có trạng thái kẹt

## 3. Thị giác

- [ ] [BLOCKER] Không có horizontal overflow ở mọi viewport (kiểm tra bằng `document.documentElement.scrollWidth === innerWidth`)
- [ ] [BLOCKER] Nút cố định không bị che bởi notch, Dynamic Island hay thanh home (safe-area)
- [ ] Nội dung không bị thanh địa chỉ Safari hoặc thanh công cụ in-app che (dùng `svh`)
- [ ] Ở 320px: chữ không tràn, không chồng lên vật thể; 3 hộp ở Scene 04 vẫn nằm trên 1 hàng
- [ ] Desktop: bố cục căn giữa, không bị kéo giãn, hai bên có không khí
- [ ] Xoay ngang trên điện thoại: vẫn dùng được (có thể thu nhỏ vật thể), không vỡ bố cục
- [ ] Màu khớp design token; màu berry chỉ ở điểm nhấn; mỗi màn hình tối đa 2 nguồn glow mạnh
- [ ] [BLOCKER] Không có lớp sáng toàn màn hình nào vượt opacity 0.35; xem thử trong phòng tối không bị chói
- [ ] Color script đúng: S01 lạnh, S03 chuyển lạnh→ấm khi thắp, S05 ấm nhất, S06 dịu mát, S07 ấm
- [ ] Mỗi khung hình chỉ có một vật thể chuyển động idle; không có lỗi nào trong danh sách "chống template AI" (DESIGN_SYSTEM §9)
- [ ] Cây thông không phải tam giác đơn giản; được chủ dự án duyệt
- [ ] Không có emoji nào trong giao diện
- [ ] Font không bị FOUT gây giật bố cục mạnh (CLS < 0.05)

## 4. Animation và hiệu năng

- [ ] [BLOCKER] `prefers-reduced-motion: reduce` thì không còn zoom, parallax, blur hay nổ hạt; tuyết chậm và thưa; mọi nội dung vẫn đầy đủ
- [ ] [BLOCKER] Không có giật đáng kể trên iPhone SE 2/11: tuyết ổn định khoảng 60fps, chuỗi mở quà không tụt dưới 45fps (đo bằng Safari Web Inspector → Timelines)
- [ ] CPU 4x slowdown (Chrome DevTools): tier tự hạ xuống `lite`, vẫn mượt
- [ ] Ẩn tab hoặc khóa màn hình: rAF dừng (kiểm tra Performance), nhạc tạm dừng; quay lại thì tiếp tục đúng
- [ ] Rời một phân cảnh: không còn timer hay listener nào sót lại (đi đủ 3 vòng Xem lại, heap không tăng dần)
- [ ] FxCanvas dừng rAF khi không có hạt
- [ ] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95, Best Practices = 100
- [ ] JS+CSS tải ban đầu < 350KB gzip; nhạc **không** được tải trước khi người nhận đồng ý
- [ ] Phân cảnh kế tiếp đã được prefetch, chuyển cảnh không có khoảng trắng hay chờ
- [ ] Pin: để Scene 07 chạy 5 phút trên iPhone, máy không nóng bất thường

## 5. Âm thanh

- [ ] [BLOCKER] Không có âm thanh nào phát trước thao tác chạm đầu tiên; công tắc ở S01 mặc định ở trạng thái TẮT
- [ ] [BLOCKER] Tắt công tắc ở Scene 01 thì **im lặng hoàn toàn** (không nhạc, không chuông, không tạo `AudioContext`); nút góc vẫn bật lại được
- [ ] [BLOCKER] Hộp nhạc *Silent Night* đúng nhịp, không lệch hay vấp khi máy bận (CPU 4x, chuyển cảnh nặng); vòng lặp nối liền
- [ ] Chuông nghe hòa với nhạc nền (đúng gam), không bị trễ rõ rệt so với thao tác chạm
- [ ] `sound.music = null` hoặc trình duyệt không có Web Audio: không lỗi, nút âm thanh được ẩn
- [ ] Không rò node âm thanh: sau 10 phút phát, bộ nhớ ổn định
- [ ] Bật/tắt nhạc có fade, không có tiếng "bụp"
- [ ] Scene 06 giảm nhạc rồi khôi phục
- [ ] Kiểm tra trên iPhone với công tắc im lặng bật và tắt (ghi lại hành vi thực tế)
- [ ] Bảng nguồn giấy phép (`ASSET_LIST.md` §6) khớp với thực tế (chỉ có giai điệu *Silent Night* thuộc phạm vi công cộng, không có file âm thanh ngoài)

## 6. Accessibility

- [ ] Dùng được hoàn toàn bằng bàn phím (Tab, Enter, Space) trên desktop; focus ring nhìn rõ
- [ ] Hộp quà, ngôi sao, 3 hộp nhỏ, phong bì là `button` thật có `aria-label` tiếng Việt
- [ ] Nội dung chữ có trong DOM (không chỉ vẽ trên canvas), đọc được bằng VoiceOver; chữ đang ẩn chờ reveal vẫn được screen reader đọc hoặc được thông báo khi hiện
- [ ] `lang="vi"` trên `<html>`; các câu tiếng Anh có `lang="en"`
- [ ] Contrast đạt WCAG AA cho mọi chữ
- [ ] Vùng chạm ≥ 44×44
- [ ] Không có nội dung nhấp nháy quá 3 lần/giây (an toàn với người nhạy cảm ánh sáng)
- [ ] Zoom trình duyệt 200% (desktop) không vỡ bố cục; không chặn pinch-zoom

## 7. Kỹ thuật

- [ ] [BLOCKER] `npm run typecheck`: 0 lỗi
- [ ] [BLOCKER] `npm run lint`: 0 lỗi, 0 cảnh báo
- [ ] [BLOCKER] `npm run build`: thành công, không có cảnh báo
- [ ] [BLOCKER] Console sạch (không error hay warning) trên toàn bộ hành trình, ở cả dev và production
- [ ] [BLOCKER] Không có hydration warning (kiểm tra cả lần tải đầu và lần reload giữa chừng)
- [ ] Không có request mạng nào ra domain ngoài lúc chạy (DevTools → Network, lọc third-party)
- [ ] `<noscript>` hiển thị lời chúc và nội dung thư

## 8. Quyền riêng tư và lập chỉ mục

- [ ] [BLOCKER] HTML có `<meta name="robots" content="noindex, nofollow">`
- [ ] [BLOCKER] Response header có `X-Robots-Tag: noindex, nofollow, noarchive`
- [ ] `robots.txt` trả về `Disallow: /`; không có sitemap
- [ ] Không có analytics, cookie hay tracking script; `localStorage` không được dùng; `sessionStorage` chỉ có khóa phân cảnh
- [ ] Preview link (Messenger/Zalo) hiển thị tiêu đề, mô tả và ảnh đúng ý, không lộ thông tin không mong muốn
- [ ] Không deploy công khai khi chưa có xác nhận của chủ dự án

## 9. Nghiệm thu cảm xúc (chủ dự án tự xem)

- [ ] Lần đầu xem trên điện thoại trong phòng tối: có cảm giác "wow" ở Scene 02 và 03
- [ ] Thư ở Scene 05 đọc thoải mái, không bị vội
- [ ] Scene 07 đủ đẹp để muốn chụp màn hình
- [ ] Không có chỗ nào thấy sến, rối mắt hay "AI đại trà"
- [ ] Tổng thời gian dễ chịu (khoảng 3–5 phút xem thong thả)
