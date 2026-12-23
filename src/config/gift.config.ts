/**
 * ★ NỘI DUNG CÁ NHÂN CỦA MÓN QUÀ — chỉ cần sửa file này.
 *
 * - Mọi câu chữ hiển thị đều lấy từ đây; không component nào tự viết chữ cá nhân.
 * - Trường có ghi "rỗng thì ẩn" có thể để "" để bỏ dòng đó khỏi giao diện.
 * - Sau khi sửa, chạy `npm run build` để kiểm tra; cấu hình sai sẽ báo lỗi bằng tiếng Việt.
 */
import type { GiftConfig } from "./gift.schema";

export const giftConfig: GiftConfig = {
  sender: { name: "" }, // tên thật: chưa dùng (chữ ký dùng letter.signature)
  recipient: { name: "", nickname: "người đẹp" },
  year: 2026,

  // Scene 00 — đếm ngược tới lúc mở quà. Mọi người đều đếm tới CÙNG một thời điểm tuyệt đối.
  // Sau thời điểm này website vào thẳng 7 phân cảnh. Đặt enabled: false để bỏ hẳn màn hình đếm ngược.
  countdown: {
    enabled: true,
    unlockAt: "2026-12-25T00:00:00+07:00", // ISO 8601, BẮT BUỘC có múi giờ (+07:00 = giờ Việt Nam)
    eyebrow: "A Little Christmas for You",
    title: "Một món quà nhỏ dành cho em...",
    subtitle: "Nhưng chưa đến lúc mở đâu, người đẹp ơi!",
    units: { days: "Ngày", hours: "Giờ", minutes: "Phút", seconds: "Giây" },
    secret: "Món quà đang được giữ bí mật",
    note: "Hẹn em vào khoảnh khắc Giáng sinh nhé!",
    dateLabel: "25.12.2026 • 00:00", // nhớ sửa cùng lúc với unlockAt
    giftLabel: "Hộp quà bí mật", // cho trình đọc màn hình
    teasers: [
      "Chưa tới giờ đâu, người đẹp ơi!",
      "Kiên nhẫn thêm một chút nha.",
      "Bí mật phải chờ đến Giáng sinh mới được bật mí.",
      "Một chút chờ đợi để món quà thêm đặc biệt.",
    ],
    unlockedTitle: "Merry Christmas, người đẹp!",
    unlockedLine: "Đã đến lúc mở món quà của em rồi...",
  },

  intro: {
    titleCard: "A Little Christmas for You",
    title: "Merry Christmas",
    lines: [
      "Giữa rất nhiều điều đặc biệt của mùa Giáng sinh...",
      "Anh có một món quà nhỏ dành riêng cho em.",
    ],
    cta: "Khám phá món quà",
    soundOptIn: "Kèm một chút nhạc nhẹ",
  },

  gift: {
    greeting: "Người đẹp ơi!",
    line: "Có một món quà đang chờ em nè.",
    hint: "Chạm để mở nhé!",
  },

  tree: {
    prompt: "Thắp sáng cây thông giúp anh nhé?",
    hint: "chạm vào ngôi sao",
    message: "Giáng sinh năm nay, chúc em luôn rạng rỡ như những ánh đèn này.",
    next: "Đi tiếp nào",
  },

  wishes: {
    title: "Dưới gốc cây có ba món quà nhỏ", // rỗng thì ẩn
    hint: "mở từng món một nhé",
    items: [
      "Chúc em luôn vui vẻ và cười thật nhiều.",
      "Chúc mọi điều em mong muốn đều trở thành hiện thực.",
      "Chúc em có một mùa đông thật ấm áp và bình yên.",
    ],
    next: "Còn một điều nữa...",
  },

  letter: {
    hint: "Và một lá thư nhỏ anh viết cho em",
    envelopeLabel: "Gửi em",
    paragraphs: [
      "Gửi người đẹp,",
      "Giáng sinh năm nay anh không biết nên tặng em món quà gì thật đặc biệt, nên anh đã dành một chút thời gian để làm riêng cho em một món quà nhỏ này.",
      "Chúc em luôn vui vẻ, xinh đẹp, bình an và gặp thật nhiều điều may mắn.",
      "Hy vọng món quà nhỏ này sẽ khiến em mỉm cười, dù chỉ một chút thôi.",
      "Merry Christmas, người đẹp!",
    ],
    signature: "Anh", // rỗng thì ẩn dòng ký tên
    next: "Em đọc xong rồi",
  },

  wish: {
    prompt: "Nhắm mắt lại một chút và ước một điều nhé!",
    cta: "Em đã ước xong rồi",
    after: "Ngôi sao đã mang điều ước của em đi rồi.", // rỗng thì ẩn
  },

  finale: {
    title: "Merry Christmas",
    dedication: "To someone special.",
    message: "Hy vọng mùa Giáng sinh này sẽ mang đến cho em thật nhiều niềm vui.",
    credit: "Made with a little magic and a lot of care.",
    globeHint: "chạm để lắc quả cầu",
    replay: "Mở lại món quà",
  },

  // Ảnh cá nhân (tùy chọn). Đang rỗng nên giao diện tự ẩn. Thêm sau theo mẫu:
  // { src: "/images/photos/01.webp", alt: "Mô tả ảnh", caption: "Chú thích" }
  photos: [],

  sound: {
    // Mặc định: hộp nhạc tổng hợp (Silent Night, 1818, phạm vi công cộng; bản phối tự viết).
    // Nếu sau này có file nhạc hợp lệ: { kind: "file", src: "/audio/ten-file.m4a", credit: "...", license: "..." }
    music: { kind: "musicbox", tune: "silent-night" },
    chimes: true,
    defaultOn: false, // công tắc ở màn hình đầu mặc định TẮT; tắt = im lặng hoàn toàn
  },

  meta: {
    title: "A Little Christmas for You",
    description: "Một món quà nhỏ.", // hiện khi gửi link qua Messenger / Zalo
    ogImage: null,
  },
};
