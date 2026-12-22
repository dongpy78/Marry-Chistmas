# Asset List

Trạng thái: ✅ đã có hoặc tự tạo · 🟡 tùy chọn, có thể thêm sau

**Tình trạng chung (21/12/2026): đã đủ tài nguyên để lập trình. Dự án không phụ thuộc file ngoài nào.**

## 1. Font (tự host qua `next/font/google`, giấy phép SIL OFL)

| Font | Weight | Subset | Trạng thái |
|---|---|---|---|
| Cormorant Garamond | 500, 600, 500 italic | latin, vietnamese | ✅ |
| Dancing Script | 500, 600 | latin, vietnamese | ✅ (dự phòng: Charm) |
| Be Vietnam Pro | 300, 400, 500 | latin, vietnamese | ✅ |

## 2. Minh họa (vẽ bằng SVG trong code)

| Vật thể | Phân cảnh | Trạng thái |
|---|---|---|
| Bầu trời: gradient, ngân hà, trăng lưỡi liềm, sao | tất cả | ✅ tự vẽ hoặc sinh bằng code |
| Silhouette cây thông xa có một bóng đèn | 01 | ✅ |
| Hộp quà lớn (tách 14 lớp: thân, nắp, nơ, khe sáng…) | 02, 07 | ✅ |
| Cây thông (sinh theo seed: chùm cành, lá kim, dây đèn xoắn ốc, 9 quả châu gồm 1 hình tim, sao 8 tia) | 03, 07 | ✅ (**duyệt thẩm mỹ ở P4**) |
| 3 hộp nhỏ (cao, rộng, tròn) và 3 thẻ quà kraft | 04, 07 | ✅ |
| Ngôi sao nhỏ, bông tuyết 6 cánh, kim tuyến | 04 | ✅ |
| Phong bì (lót họa tiết), con dấu sáp tim, thư gấp ba | 05 | ✅ |
| Quả cầu tuyết và cảnh thu nhỏ bên trong | 06, 07 | ✅ |
| Sprite tuyết (lạnh và ấm), bokeh, lấp lánh, sao băng, Đốm Sáng | tất cả | ✅ sinh bằng code lúc chạy |
| Texture grain | tất cả | ✅ sinh một lần, lưu `public/textures/grain.png` (khoảng 5KB) |

## 3. Âm thanh (100% tổng hợp bằng Web Audio, không có file)

| Asset | Trạng thái | Ghi chú |
|---|---|---|
| Nhạc nền: hộp nhạc *Silent Night* | ✅ phương án C (đã chốt) | Dữ liệu nốt và bản phối tự viết; âm sắc lưỡi thép hộp nhạc; xem ANIMATION_SPEC §8 |
| Tiếng chuông (mở quà, thắp sao, quả châu, sao băng, lắc cầu) | ✅ | Gam G ngũ cung, luôn hòa với nhạc nền |
| Tiếng "tách" khi bóc sáp, tiếng click của nút | ✅ | Noise qua bộ lọc |
| Reverb | ✅ | Impulse response sinh bằng code |

Công tắc âm thanh mặc định tắt; tắt = im lặng hoàn toàn (đã chốt).

## 4. Nội dung cá nhân

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| Chữ ký thư | ✅ "Anh" | `letter.signature` |
| Tên người nhận | ✅ "người đẹp" | Theo brief |
| Lời chào, thư, 3 lời chúc, câu kết | ✅ | Nguyên văn từ brief |
| Các câu dẫn đường | ✅ đã duyệt | Bảng §0 trong `STORYBOARD.md` |
| Năm | ✅ 2026 | |
| Ảnh cá nhân | 🟡 chưa dùng | `photos: []`, giao diện tự ẩn. Thêm sau: đặt ảnh vào `public/images/photos/`, khai báo trong config; ảnh hiện kiểu polaroid ở S05 |
| OG image 1200×630 (preview khi gửi link) | ✅ tự thiết kế ở P8 | Hộp quà và Đốm Sáng trên nền đêm, không có tên riêng |

## 5. Icon và favicon

| Asset | Trạng thái |
|---|---|
| `icon.svg` (sao 8 tia gold trên nền night) | ✅ tự vẽ |
| `apple-icon.png` 180×180 | ✅ xuất từ SVG |
| Icon UI: `RotateCcw`, `VolumeX` (dự phòng) | ✅ Lucide |

## 6. Bảng ghi nguồn và giấy phép

| Tài nguyên | Nguồn | Tác giả | Giấy phép | Ghi chú |
|---|---|---|---|---|
| Giai điệu *Silent Night (Stille Nacht)* | Sáng tác năm 1818 | Franz Xaver Gruber (nhạc), Joseph Mohr (lời, không dùng) | Phạm vi công cộng | Chỉ dùng giai điệu; bản phối hộp nhạc tự viết trong `score.ts`; không dùng bản thu hay bản phối của ai khác |
| Cormorant Garamond, Dancing Script, Be Vietnam Pro | Google Fonts | Các tác giả tương ứng | SIL OFL 1.1 | Tự host |
| Icon | lucide-react | Lucide contributors | ISC | |

Khi thêm bất kỳ tài nguyên nào khác (ảnh, file nhạc), phải thêm một dòng vào bảng này.
