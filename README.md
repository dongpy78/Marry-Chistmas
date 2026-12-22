# A Little Christmas for You

Website Giáng sinh tương tác một trang, 7 phân cảnh, làm quà tặng.
Không backend, không thu thập dữ liệu, không gọi ra ngoài lúc chạy.

## Chạy trên máy

Cần Node.js 20.9 trở lên.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build production
npm run start      # chạy bản production đã build
npm run lint
npm run typecheck
```

## Sửa nội dung

Mọi câu chữ hiển thị nằm trong **`src/config/gift.config.ts`**:
- `intro`, `gift`, `tree`, `wishes`, `letter`, `wish`, `finale`: chữ của 7 phân cảnh.
- `photos`: mảng rỗng nghĩa là giao diện tự ẩn phần ảnh.

Viết tiếng Việt có dấu đầy đủ. Sửa xong, chạy `npm run build` để kiểm tra cấu hình trước khi đưa lên.

## Đưa lên GitHub

1. Vào <https://github.com/new>:
   - nhập tên repo;
   - chọn **Public** hoặc **Private**;
   - **không** tick "Add a README", ".gitignore" hay "license" (repo phải trống).
2. Mở terminal trong thư mục dự án, chạy:

   ```bash
   git remote add origin https://github.com/<tên-tài-khoản>/<tên-repo>.git
   git push -u origin main
   ```

   Lần đầu, cửa sổ đăng nhập GitHub sẽ mở ra trên trình duyệt.

   Repo có lịch sử ảnh chụp màn hình (khoảng 120 MB), nên lần push đầu có thể mất vài phút.
3. Về sau, mỗi lần sửa:

   ```bash
   git add -A
   git commit -m "mô tả thay đổi"
   git push
   ```

## Deploy lên Vercel

1. Vào <https://vercel.com/new> và đăng nhập bằng tài khoản GitHub.
2. Ở mục **Import Git Repository**, chọn repo vừa tạo, bấm **Import**. Nếu không thấy repo, bấm "Adjust GitHub App Permissions" để cấp quyền cho repo đó.
3. Giữ nguyên mặc định:
   - Framework Preset: **Next.js**;
   - Root Directory: `./`;
   - Build Command: `next build`.

   **Không cần** Environment Variables.
4. Bấm **Deploy** và chờ khoảng 1–2 phút. Vercel cấp một địa chỉ dạng `https://<tên-dự-án>.vercel.app`.
5. Từ giờ, mỗi lần `git push` lên nhánh `main`, Vercel tự build và cập nhật.

Lưu ý:
- Ai có đường link đều mở được trang.
- Trang có `noindex, nofollow` (thẻ meta, header `X-Robots-Tag` và `robots.txt`) để không xuất hiện trên công cụ tìm kiếm.
- Không bật "Vercel Authentication" hay "Password Protection" cho bản production. Nếu bật, người nhận sẽ bị chặn bởi màn hình đăng nhập.

## Tài liệu

Thiết kế, kịch bản, animation và kết quả kiểm thử nằm trong `docs/`. Bắt đầu từ `CLAUDE.md` và `docs/PROGRESS.md`.

Nhạc nền là *Silent Night* (Franz Gruber, 1818, thuộc phạm vi công cộng). Bản phối được tổng hợp trực tiếp bằng Web Audio, không dùng file nhạc ngoài.
