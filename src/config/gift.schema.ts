/**
 * Kiểu dữ liệu và kiểm tra nhẹ cho gift.config.ts.
 * validateGiftConfig() chạy ở server (layout) nên lỗi cấu hình sẽ làm `next build` dừng
 * với thông báo tiếng Việt rõ ràng.
 */

export type MusicSource =
  | { kind: "musicbox"; tune: "silent-night" }
  | { kind: "file"; src: string; credit?: string; license?: string }
  | null;

export type Photo = { src: string; alt: string; caption?: string };

export type GiftConfig = {
  sender: { name: string };
  recipient: { name: string; nickname: string };
  year: number;
  countdown: {
    enabled: boolean;
    /** ISO 8601 có múi giờ, ví dụ "2026-12-25T00:00:00+07:00". */
    unlockAt: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    units: { days: string; hours: string; minutes: string; seconds: string };
    secret: string;
    note: string;
    dateLabel: string;
    giftLabel: string;
    teasers: readonly string[];
    unlockedTitle: string;
    unlockedLine: string;
  };
  intro: {
    titleCard: string;
    title: string;
    lines: readonly [string, string];
    cta: string;
    soundOptIn: string;
  };
  gift: { greeting: string; line: string; hint: string };
  tree: { prompt: string; hint: string; message: string; next: string };
  wishes: {
    title: string;
    hint: string;
    items: readonly [string, string, string];
    next: string;
  };
  letter: {
    hint: string;
    envelopeLabel: string;
    paragraphs: readonly string[];
    signature: string;
    next: string;
  };
  wish: { prompt: string; cta: string; after: string };
  finale: {
    title: string;
    dedication: string;
    message: string;
    credit: string;
    globeHint: string;
    replay: string;
  };
  photos: readonly Photo[];
  sound: { music: MusicSource; chimes: boolean; defaultOn: boolean };
  meta: { title: string; description: string; ogImage: string | null };
};

/** Các trường bắt buộc phải có chữ (trường được phép rỗng thì không nằm ở đây). */
const REQUIRED_PATHS = [
  "intro.title",
  "intro.cta",
  "gift.greeting",
  "gift.hint",
  "tree.message",
  "tree.next",
  "wishes.next",
  "letter.next",
  "wish.prompt",
  "wish.cta",
  "finale.title",
  "finale.replay",
  "meta.title",
] as const;

function read(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

export function validateGiftConfig(config: GiftConfig): GiftConfig {
  const errors: string[] = [];

  for (const path of REQUIRED_PATHS) {
    const value = read(config, path);
    if (typeof value !== "string" || value.trim() === "") {
      errors.push(`"${path}" không được để trống.`);
    }
  }
  if (config.wishes.items.length !== 3) {
    errors.push(`"wishes.items" phải có đúng 3 lời chúc (hiện có ${config.wishes.items.length}).`);
  }
  if (config.letter.paragraphs.length === 0) {
    errors.push(`"letter.paragraphs" cần ít nhất một đoạn.`);
  }
  const cd = config.countdown;
  if (cd.enabled) {
    if (!/(Z|[+-]\d{2}:\d{2})$/.test(cd.unlockAt) || Number.isNaN(Date.parse(cd.unlockAt))) {
      errors.push(`"countdown.unlockAt" phải là thời điểm ISO 8601 có múi giờ, ví dụ "2026-12-25T00:00:00+07:00" (hiện là "${cd.unlockAt}").`);
    }
    for (const key of ["title", "unlockedTitle", "giftLabel"] as const) {
      if (cd[key].trim() === "") errors.push(`"countdown.${key}" không được để trống.`);
    }
    for (const [key, label] of Object.entries(cd.units)) {
      if (label.trim() === "") errors.push(`"countdown.units.${key}" không được để trống.`);
    }
    if (cd.teasers.length === 0) errors.push(`"countdown.teasers" cần ít nhất một lời nhắn.`);
  }
  if (!Number.isInteger(config.year) || config.year < 2000 || config.year > 2100) {
    errors.push(`"year" không hợp lệ: ${config.year}.`);
  }
  for (const photo of config.photos) {
    if (!photo.src.startsWith("/")) {
      errors.push(`Ảnh "${photo.src}" phải nằm trong thư mục public/ và bắt đầu bằng "/".`);
    }
  }
  const music = config.sound.music;
  if (music && music.kind === "file" && !music.src.startsWith("/")) {
    errors.push(`File nhạc "${music.src}" phải nằm trong thư mục public/ và bắt đầu bằng "/".`);
  }

  if (errors.length > 0) {
    throw new Error(`[gift.config.ts] Cấu hình chưa hợp lệ:\n- ${errors.join("\n- ")}`);
  }
  return config;
}

/** Chuẩn hóa NFC để dấu tiếng Việt luôn ở dạng dựng sẵn (tránh dấu bị tách khi animate). */
export function nfc(text: string): string {
  return text.normalize("NFC");
}
