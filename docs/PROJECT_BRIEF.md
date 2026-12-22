# Project Brief — A Little Christmas for You

## 1. Tóm tắt

Một món quà Giáng sinh kỹ thuật số, gửi bằng một đường link. Người nhận mở trên điện thoại và đi qua 7 phân cảnh ngắn, như một bộ phim nhỏ có tương tác. Cảm xúc dẫn dắt theo trình tự: **tò mò → bất ngờ → vui → ấm áp → lắng lại**.

- Người dùng duy nhất: một người nhận cụ thể.
- Thiết bị chính: iPhone, Safari, cầm dọc. Thiết bị phụ: Android Chrome, máy tính.
- Thời lượng mục tiêu: 3–5 phút nếu xem thong thả, khoảng 90 giây nếu bấm nhanh.
- Bối cảnh mở link: khả năng cao là buổi tối, phòng tối, mở từ Messenger, Zalo hoặc Instagram (trình duyệt in-app).

## 2. Mục tiêu

1. Người nhận cảm thấy món quà được **làm riêng cho mình**, không phải template.
2. Mỗi phân cảnh có một khoảnh khắc "à" do chính người nhận tạo ra bằng một lần chạm: mở quà, thắp cây, mở thư, ước.
3. Chất lượng thị giác ngang các trang sáng tạo trên Awwwards, nhưng **tiết chế**: ít yếu tố, mỗi yếu tố đều được làm kỹ.
4. Chạy mượt trên iPhone đời cũ (ví dụ iPhone 11 hoặc SE 2), không giật, không phải chờ.

## 3. Ngoài phạm vi

- Backend, database, đăng nhập, form, lưu điều ước.
- Analytics, tracking, cookie.
- Đa ngôn ngữ (chỉ tiếng Việt, kèm một vài câu tiếng Anh theo kịch bản).
- 3D thật bằng WebGL hoặc Three.js.
- Deploy công khai khi chưa có lệnh của chủ dự án.

## 4. Nguyên tắc sáng tạo

1. **Ấm, không ồn ào.** Ánh sáng vàng ấm trên nền xanh đêm sâu. Màu đỏ chỉ dùng cho hộp quà, quả châu và con dấu.
2. **Chạm, rồi phép màu.** Mọi hiệu ứng lớn đều là phản hồi cho một hành động của người nhận. Không có pháo hoa tự nổ.
3. **Khoảng lặng.** Chữ xuất hiện chậm, có khoảng nghỉ để đọc. Màn hình chỉ có một tiêu điểm tại mỗi thời điểm.
4. **Thủ công, không công nghiệp.** Cây thông, hộp quà và phong bì được vẽ bằng SVG có kết cấu, ánh sáng và chiều sâu riêng. Không dùng icon hay clip-art.
5. **Không bắt chờ.** Mỗi chuỗi animation có thể bấm để đi tiếp. Nút "tiếp tục" xuất hiện trong tối đa khoảng 2,5 giây.
6. **Người nhận không bị đánh giá.** Không có câu hỏi, không có điểm số, không bắt nhập gì.
7. **Một sợi chỉ xuyên suốt: "Đốm Sáng".** Món quà thật ra là một đốm sáng nhỏ: trốn trong hộp quà, hóa thành ngôi sao thắp sáng cây thông, nằm trong con dấu lá thư, bay lên thành sao băng mang theo điều ước, và cuối cùng ở lại trong một quả cầu tuyết để em giữ. Đốm sáng nối các cảnh lại với nhau bằng một máy quay liên tục.
8. **Color script.** Màu đi từ lạnh (ánh trăng, tò mò) sang ấm (ánh nến, xúc động), lắng lại dịu mát khi ước, và ấm nhất ở cảnh cuối.

## 5. Đối tượng và giọng văn

- Xưng hô: "anh – em". Mặc định gọi người nhận là "người đẹp" (lấy từ prompt gốc, sửa được trong config).
- Giọng văn: dịu dàng, hơi tinh nghịch ở phân cảnh 2 ("Người đẹp ơi!"), chân thành ở phân cảnh 5 và 7.
- Không sến quá mức, không tỏ tình trực tiếp. Món quà để lại cảm giác được quan tâm, không tạo áp lực.

## 6. Hành trình 7 phân cảnh

| # | Tên | Cảm xúc | Hành động của người nhận |
|---|---|---|---|
| 01 | The Beginning | tò mò | bấm "Khám phá món quà" (đồng thời hỏi có bật nhạc không) |
| 02 | The Secret Gift | háo hức | chạm vào hộp quà |
| 03 | The Christmas Tree | thích thú | chạm vào ngôi sao để thắp sáng cây |
| 04 | Little Wishes | vui | mở 3 món quà nhỏ |
| 05 | A Letter for You | xúc động | chạm vào phong bì, đọc thư |
| 06 | Make a Wish | lắng lại | nhắm mắt, ước, bấm "Em đã ước xong rồi" |
| 07 | The Final Moment | ấm áp, trọn vẹn | ngắm, có thể bấm xem lại |

Chi tiết: `STORYBOARD.md`.

## 7. Cá nhân hóa

Mọi thứ cá nhân nằm trong `src/config/gift.config.ts`: tên người gửi, tên người nhận, lời chào, thư, lời chúc, năm, ảnh, nhạc, lời kết. Chủ dự án chỉ cần sửa file này để thay nội dung.

## 8. Tiêu chí thành công

- Người nhận đi hết 7 phân cảnh mà không bối rối không biết bấm vào đâu.
- Không có giật hình đáng kể trên iPhone 11 hoặc SE 2 ở Safari.
- Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95, Best Practices = 100.
- Lượt tải đầu nhỏ hơn khoảng 350 KB JS+CSS gzip; module hộp nhạc được import động sau khi người nhận bật âm thanh.
- Không có lỗi TypeScript, lỗi hydration hay lỗi trong console.

## 9. Quyết định đã chốt

| Quyết định | Lý do |
|---|---|
| Một trang, state machine thay cho nhiều route | Nhạc phát liên tục, chuyển cảnh liền mạch, không có màn hình tải |
| Motion, không dùng GSAP | Đủ cho mọi hiệu ứng trong kịch bản, bundle nhỏ hơn, hợp với React |
| SVG cho vật thể, Canvas cho hạt | SVG nét ở mọi DPR và animate được từng phần; Canvas chịu được hàng trăm hạt |
| Không dùng WebGL | Rủi ro trên Safari và trình duyệt in-app, nặng pin, không cần thiết |
| Toàn bộ âm thanh tổng hợp bằng Web Audio: hộp nhạc *Silent Night* (phạm vi công cộng, bản phối tự viết) và chuông đúng gam | 0 KB tải xuống, không lo bản quyền, chuông luôn hòa với nhạc |
| Công tắc âm thanh lồng vào nút ở Scene 01, **mặc định tắt**; tắt = im lặng hoàn toàn | Đúng yêu cầu "phát nhạc khi người dùng đồng ý", đúng chính sách autoplay của iOS, tôn trọng lựa chọn của người nhận |
| Đốm Sáng và máy quay liên tục | Chuyển cảnh liền mạch, tạo cho món quà một câu chuyện riêng thay vì 7 màn hình rời rạc |
| Finale "Keepsake": hành trình nằm trong quả cầu tuyết | Một kết thúc người nhận có thể "giữ" và chạm vào |
| Chữ ký thư "Anh"; chưa dùng ảnh (config sẵn sàng) | Chủ dự án chốt ngày 21/12/2026 |
| Trễ tiến độ thì giữ ý tưởng, cắt chi tiết | Chủ dự án chốt; thứ tự cắt nằm trong IMPLEMENTATION_PLAN §7 |
