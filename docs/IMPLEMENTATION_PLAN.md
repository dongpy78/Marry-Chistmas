# Implementation Plan

## 1. Stack và phiên bản

| Gói | Ghi chú |
|---|---|
| `next` (bản ổn định mới nhất, App Router) | Có Turbopack cho dev |
| `react`, `react-dom` | Đi kèm Next |
| `typescript` | `strict`, `noUncheckedIndexedAccess` |
| `tailwindcss` v4 + `@tailwindcss/postcss` | Token khai báo bằng `@theme` |
| `motion` | `import { motion, AnimatePresence } from "motion/react"` |
| `lucide-react` | Icon |
| `eslint` + `eslint-config-next` | Lint |

Không thêm thư viện nào khác nếu không có lý do được ghi vào CLAUDE.md. Không dùng GSAP, Three.js, Howler hay thư viện tuyết dựng sẵn.

## 2. Kiến trúc

```
app/layout.tsx  (server)
 ├─ fonts, metadata (noindex), viewport (viewportFit cover, themeColor #081525)
 └─ app/page.tsx (server) → <Experience /> (client, dynamic boundary)
      ExperienceProvider (useReducer: scene, flags, motionTier, audio)
       ├─ SkyBackdrop           z0   gradient (CSS var theo color script), ngân hà, trăng, sao, cây xa; parallax theo camera
       ├─ SnowCanvas layer=far  z10  tuyết xa + bokeh, bắt sáng theo keyLight
       ├─ SceneStage            z20  AnimatePresence (cảnh chồng nhau) → Scene01..07 (lazy)
       ├─ Ember                 z25  Đốm Sáng, bay giữa các mỏ neo
       ├─ SnowCanvas layer=near z30
       ├─ FxCanvas              z40
       ├─ Atmosphere            z50  vignette, grain, flash (≤ 0.35)
       ├─ Letterbox             z55
       └─ HUD                   z60  SoundToggle, ChapterMark
      Singleton ngoài React tree (truy cập qua hook):
       ├─ CameraStore     MotionValue x/y/scale/focus + cameraTo(sceneId)
       ├─ EmberController mỏ neo đã đăng ký, trạng thái, flyTo()
       ├─ SceneDirector   keyLight, mật độ tuyết, color script của cảnh hiện tại
       └─ AudioEngine     MusicBox + chime + master gain
```

Mỗi Scene khai báo một object `SceneSpec` (`camera`, `keyLight`, `snowDensity`, `sky`, `musicLayer`). `SceneDirector` áp các giá trị này khi cảnh trở thành cảnh hiện tại, nên các giá trị thay đổi mượt mà không cần cảnh tự quản lý lớp nền.

### State machine
```ts
type SceneId = 'beginning' | 'gift' | 'tree' | 'wishes' | 'letter' | 'wish' | 'finale';

type State = {
  scene: SceneId;
  transitioning: boolean;          // chống double-advance
  soundPref: 'on' | 'off' | 'unset';
  treeLit: boolean;
  wishesOpened: [boolean, boolean, boolean];
  letterOpened: boolean;
};

type Action =
  | { type: 'NEXT' }
  | { type: 'RESTART' }
  | { type: 'SET_SOUND'; pref: 'on' | 'off' }
  | { type: 'LIGHT_TREE' }
  | { type: 'OPEN_WISH'; index: 0 | 1 | 2 }
  | { type: 'OPEN_LETTER' }
  | { type: 'TRANSITION_DONE' };
```
- Thứ tự phân cảnh là mảng `SCENE_ORDER`. `NEXT` chỉ có hiệu lực khi `!transitioning`.
- `sessionStorage` lưu `scene` để khôi phục khi lỡ reload. Khi khôi phục mà có nhạc thì **không** tự phát; người nhận bấm nút nhạc để phát.
- Mỗi Scene là một component nhận `onComplete()`, ngoài ra không biết gì về phân cảnh khác.

### Âm thanh (`AudioEngine`)
- Tạo `AudioContext` **lười**, chỉ trong handler của thao tác chạm, và **chỉ khi âm thanh đang bật**. Tắt công tắc = không có âm thanh nào (đã chốt).
- Đồ thị âm thanh: `MusicBox → musicGain ─┐`, `Chime → chimeGain ─┼→ reverb (Convolver, IR tự sinh) + dry → masterGain → destination`.
- **MusicBox** (`src/lib/audio/musicbox/`):
  - `score.ts`: dữ liệu nốt *Silent Night* (Sol trưởng, 3/4), gồm các lớp `melody`, `harmony` (quãng 3), `bass`, cùng 3 biến thể vòng lặp như ANIMATION_SPEC §8.1.
  - `voice.ts`: một nốt = 4 oscillator sine (tỷ lệ 1, 2.76, 5.40, 8.93) cộng noise click; envelope theo cao độ. Node được tự giải phóng sau khi nốt tắt.
  - `scheduler.ts`: lookahead 25ms / 120ms, humanize ±8ms và ±10% velocity, ritardando cuối vòng, bật/tắt lớp theo `musicLayer` của cảnh.
  - `reverb.ts`: tạo impulse response stereo 2.4s bằng noise.
- **Chime** (`chime.ts`): dùng lại `voice.ts` với âm sắc chuông, nốt thuộc gam G ngũ cung, lượng tử hóa nhẹ vào nhịp (≤ 80ms).
- Thiết kế vẫn mở để sau này dùng file nhạc: `sound.music = { kind: "file", src }` sẽ dùng `HTMLAudioElement → MediaElementSource → musicGain` thay cho MusicBox.
- Ducking theo bảng lớp nhạc (ANIMATION_SPEC §8.2).
- Lưu ý iOS: công tắc im lặng (silent switch) sẽ tắt Web Audio. Không có cách vượt qua hợp lệ nào, nên chấp nhận. Có thể đặt `navigator.audioSession.type = 'playback'` khi API này tồn tại (Safari 17+), để nhạc phát cả khi gạt im lặng. Phải kiểm thử thực tế.
- Không có file nhạc hoặc file lỗi: bắt lỗi, ẩn công tắc nhạc, không hiện lỗi cho người nhận.

### Tier thiết bị
`src/lib/device/useMotionTier.ts`: đọc media query, `hardwareConcurrency`, `deviceMemory`, `connection.saveData`, và nhận tín hiệu hạ cấp từ `FrameBudget`. Trả về giá trị ổn định sau mount; trước mount mặc định là `lite` để server và client khớp nhau (không hydration mismatch).

## 3. Cấu trúc thư mục

```
.
├─ CLAUDE.md
├─ docs/…
├─ public/
│  ├─ audio/            # (trống cho tới khi có file hợp lệ)
│  ├─ images/photos/    # ảnh cá nhân (tùy chọn)
│  ├─ og/og-cover.jpg   # ảnh preview khi gửi link (tùy chọn)
│  ├─ textures/grain.png
│  ├─ icon.svg, apple-icon.png
│  └─ robots.txt
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx
│  │  ├─ page.tsx
│  │  └─ globals.css            # @theme tokens, base, utilities
│  ├─ config/
│  │  ├─ gift.config.ts         # ★ NỘI DUNG CÁ NHÂN — sửa ở đây
│  │  └─ gift.schema.ts         # type + validate nhẹ lúc build
│  ├─ experience/
│  │  ├─ Experience.tsx
│  │  ├─ ExperienceProvider.tsx
│  │  ├─ SceneStage.tsx
│  │  └─ scenes/
│  │     ├─ Scene01Beginning.tsx
│  │     ├─ Scene02Gift.tsx
│  │     ├─ Scene03Tree.tsx
│  │     ├─ Scene04Wishes.tsx
│  │     ├─ Scene05Letter.tsx
│  │     ├─ Scene06Wish.tsx
│  │     └─ Scene07Finale.tsx
│  ├─ components/
│  │  ├─ layers/  SkyBackdrop, SnowCanvas, Ember, FxCanvas, Atmosphere, Letterbox
│  │  ├─ art/     GiftBox, ChristmasTree, MiniGift, GiftTag, Envelope, Letter,
│  │  │           SnowGlobe, GlobeWorld, NorthStar, Snowflake
│  │  ├─ text/    BlurRise, MaskRise, SoftFade, HandwrittenReveal
│  │  └─ ui/      PrimaryButton, TextButton, SoundToggle, ChapterMark, TapHint
│  ├─ lib/
│  │  ├─ camera/  CameraStore.ts, useCamera.ts, sceneSpecs.ts
│  │  ├─ ember/   EmberController.ts, useEmberAnchor.ts
│  │  ├─ scene/   SceneDirector.ts (keyLight, mật độ tuyết, color script)
│  │  ├─ motion/  easings.ts, springs.ts, durations.ts, useTimeline.ts, useRafLoop.ts
│  │  ├─ canvas/  sprites.ts, snow.ts, fx.ts, pool.ts, resize.ts, globeSnow.ts
│  │  ├─ audio/   AudioEngine.ts, chime.ts, useAudio.ts
│  │  │  └─ musicbox/  score.ts, voice.ts, scheduler.ts, reverb.ts
│  │  ├─ art/     rng.ts (mulberry32), treeGeometry.ts (sinh cây theo seed)
│  │  ├─ device/  useMotionTier.ts, FrameBudget.ts, useVisibility.ts
│  │  └─ text/    splitGraphemes.ts, measureLines.ts
│  └─ types/
├─ next.config.ts     # headers: X-Robots-Tag, security headers
├─ vercel.json        # (chỉ khi cần thêm cấu hình)
└─ package.json
```

## 4. File cấu hình (đã chốt nội dung)

```ts
// src/config/gift.config.ts
export const giftConfig = {
  sender: { name: "" },                     // tên thật: chưa dùng (chữ ký dùng letter.signature)
  recipient: { name: "", nickname: "người đẹp" },
  year: 2026,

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
    title: "Dưới gốc cây có ba món quà nhỏ",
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
    signature: "Anh",                         // rỗng thì ẩn dòng ký tên
    next: "Em đọc xong rồi",
  },
  wish: {
    prompt: "Nhắm mắt lại một chút và ước một điều nhé!",
    cta: "Em đã ước xong rồi",
    after: "Ngôi sao đã mang điều ước của em đi rồi.",   // rỗng thì ẩn
  },
  finale: {
    title: "Merry Christmas",
    dedication: "To someone special.",
    message: "Hy vọng mùa Giáng sinh này sẽ mang đến cho em thật nhiều niềm vui.",
    credit: "Made with a little magic and a lot of care.",
    globeHint: "chạm để lắc quả cầu",
    replay: "Mở lại món quà",
  },
  // Ảnh cá nhân: hiện đang rỗng nên giao diện tự ẩn. Thêm sau theo mẫu:
  // { src: "/images/photos/01.webp", alt: "…", caption: "…" }
  photos: [] as { src: string; alt: string; caption?: string }[],
  sound: {
    // Mặc định: hộp nhạc tổng hợp. Đổi sang file nếu sau này có:
    // { kind: "file", src: "/audio/xxx.m4a", credit: "…", license: "…" }
    music: { kind: "musicbox", tune: "silent-night" } as
      | { kind: "musicbox"; tune: "silent-night" }
      | { kind: "file"; src: string; credit?: string; license?: string }
      | null,
    chimes: true,
    defaultOn: false,                         // công tắc ở S01 mặc định TẮT; người nhận tự bật. Tắt = im lặng hoàn toàn
  },
  meta: {
    title: "A Little Christmas for You",
    description: "Một món quà nhỏ.",          // hiện khi gửi link qua Messenger/Zalo
    ogImage: null as null | string,
  },
} as const;
```
- `gift.schema.ts` kiểm tra lúc build: `wishes.items` có đúng 3 phần tử, đường dẫn ảnh hoặc nhạc trỏ vào `public/` có tồn tại, không có chuỗi bắt buộc nào rỗng. Sai thì báo lỗi rõ ràng bằng tiếng Việt.

## 5. Tối ưu hiệu năng

| Hạng mục | Biện pháp |
|---|---|
| JS ban đầu | Scene01 và các lớp nền nằm trong bundle chính. Scene02–07 được tách bằng `next/dynamic` và **prefetch phân cảnh kế tiếp** ngay khi phân cảnh hiện tại mount, để không bao giờ phải chờ |
| Font | `next/font`, subset `latin` + `vietnamese`, `display: swap`, chỉ các weight đã liệt kê. Preload font Display và Body; font Script không preload |
| Nhạc | Hộp nhạc tổng hợp: **0 KB tải xuống**. Module `musicbox` được import động khi người nhận bật âm thanh. (Nếu sau này đổi sang file: `preload="none"`, AAC `.m4a` dưới 2.5MB) |
| Ảnh | `next/image`, AVIF hoặc WebP, `sizes` chuẩn, `loading="lazy"`. Ảnh chỉ xuất hiện ở Scene 05 |
| SVG | Inline trong component (để animate được), tối ưu bằng SVGO thủ công, không nhúng raster |
| Canvas | Sprite render sẵn, object pool, DPR cap, dừng khi ẩn tab hoặc không có hạt, `ResizeObserver` có debounce |
| Render | Không re-render React trong vòng lặp animation; canvas và CSS var được cập nhật trực tiếp qua ref |
| Layout | Chỉ dùng transform/opacity; `will-change` chỉ gắn trong lúc animation chạy |
| CSS | Tailwind v4 tự purge. Không có CSS framework thứ hai |
| Pin | `full` giới hạn khoảng 60fps; `lite` vẽ bokeh và tuyết xa ở 30fps |

## 6. noindex và bảo mật

- `metadata.robots = { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }`.
- `next.config.ts → headers()`: `X-Robots-Tag: noindex, nofollow, noarchive`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy` tắt camera, mic và geolocation.
- `robots.txt`: `Disallow: /`. Lưu ý: disallow khiến bot không đọc được thẻ noindex, nhưng header `X-Robots-Tag` vẫn có tác dụng với bot nào có request. Kết hợp cả hai là đủ cho mục đích "hạn chế".
- Không có sitemap.
- Mẹo cho chủ dự án: deploy với tên project Vercel khó đoán, không đăng link công khai.

## 7. Các giai đoạn lập trình

Mỗi giai đoạn kết thúc bằng: `typecheck` + `lint` + `build` sạch, chạy thử trên Chrome DevTools ở chế độ iPhone, kèm ghi chú gửi chủ dự án.

Hạn chót: **trước 24/12/2026.**

| Ngày | Giai đoạn | Nội dung | Kết quả kiểm tra được |
|---|---|---|---|
| 22/12 sáng | **P0. Scaffold** | create-next-app (TS, Tailwind v4, App Router, src/), cài motion và lucide, font, token `@theme`, metadata noindex, headers, `gift.config.ts` + schema | Trang màu night, font tiếng Việt đúng dấu |
| 22/12 sáng | **P1. Nền tảng** | Provider, SceneStage (cảnh chồng nhau), CameraStore, SceneDirector, SkyBackdrop, SnowCanvas, Ember, FxCanvas, Atmosphere, Letterbox, HUD, motion tier, FrameBudget, useRafLoop, useTimeline | Đi qua 7 cảnh placeholder; tuyết, camera và Đốm Sáng chạy |
| 22/12 chiều | **P2. Âm thanh** | MusicBox *Silent Night*, chime, SoundToggle, công tắc ở S01 | Hộp nhạc chạy đúng nhịp trên iPhone thật; tắt công tắc thì im lặng |
| 22/12 chiều | **P3. S01 + S02** | Mở đầu kiểu phim, hộp quà SVG, chuỗi mở quà 3 nhịp, chuyển 01→02→03 | **Chủ dự án xem trên iPhone qua LAN** (`npm run dev -- -H 0.0.0.0`) |
| 23/12 sáng | **P4. S03** | Cây thông sinh theo seed, dây đèn xoắn ốc, thắp sáng, sóng đèn | **Chủ dự án duyệt thẩm mỹ cây** |
| 23/12 sáng | **P5. S04** | 3 hộp, thẻ quà treo, 3 animation lời chúc | Mở được theo mọi thứ tự |
| 23/12 chiều | **P6. S05** | Phong bì, con dấu, thư gấp ba, viết tay, chữ ký "Anh" | Đọc tốt ở 320px, Safari không lỗi 3D |
| 23/12 chiều | **P7. S06 + S07** | Bầu trời, quả cầu tuyết, nhịp thở, sao băng, kéo máy quay ra, lắc cầu, Mở lại | Đi trọn vòng, replay sạch state |
| 23/12 tối | **P8. Đánh bóng** | Micro-interactions, haptic, noscript, OG image, favicon, tinh chỉnh timing | — |
| 23/12 tối | **P9. QA** | Toàn bộ `QA_CHECKLIST.md`, Lighthouse, đo trên máy thật | Báo cáo QA |
| 24/12 sáng | **P10. Bàn giao** | README tiếng Việt: cách sửa config, cách tự deploy Vercel (**không tự deploy**) | — |

Phần nặng nhất: P3, P4, P6 và P7 (minh họa SVG cộng chuỗi animation).

### Thứ tự cắt nếu trễ
Nguyên tắc đã chốt: **giữ ý tưởng, cắt chi tiết.** Luôn giữ Đốm Sáng, máy quay liên tục và finale quả cầu tuyết. Cắt theo thứ tự:
1. Bông tuyết hero và gió giật
2. Tuyết dạt theo ngón tay
3. Quả châu trái tim
4. Đoạn dây đèn quấn sau cây (chỉ giữ dây phía trước)
5. Thư gấp ba (thay bằng thư trượt lên đơn giản)
6. Hộp #2 mở 4 mặt như cánh hoa (thay bằng nắp bật)

## 8. Rủi ro và cách xử lý

| Rủi ro | Xử lý |
|---|---|
| Trình duyệt in-app (Messenger, Zalo, Instagram) hạn chế audio hoặc có thanh công cụ chiếm chỗ | Dùng `svh`, test trực tiếp trong in-app browser; nhạc chỉ là tùy chọn |
| iOS gạt im lặng thì không có tiếng | Thử `navigator.audioSession`; nếu không được thì chấp nhận, giao diện vẫn trọn vẹn |
| 3D transform phong bì lỗi trên Safari | Dùng div thay vì `<g>`; fallback fade theo tier |
| Dancing Script lỗi dấu chồng | Kiểm tra ở P0, có phương án Charm |
| Cây thông không đủ đẹp | Làm sớm (P4) và lấy phản hồi sớm; có thể vẽ lại theo ảnh tham khảo của chủ dự án |
| Máy yếu bị giật | Hệ thống tier + FrameBudget tự hạ cấp |
| Nội dung trên màn hình 320px bị chật | Thang chữ fluid; kiểm tra 320×568 (iPhone SE 1) ở mọi phân cảnh |

## 9. Câu hỏi mở

Không còn câu hỏi mở. Các quyết định đã chốt được ghi trong `CLAUDE.md` §2.
