/**
 * Tách chuỗi thành grapheme để dấu tiếng Việt không bị tách khỏi chữ cái khi animate
 * (ANIMATION_SPEC.md §7.2). Fallback: Array.from trên chuỗi đã chuẩn hóa NFC.
 */
export function splitGraphemes(text: string, locale = "vi"): string[] {
  const s = text.normalize("NFC");
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(locale, { granularity: "grapheme" });
    return Array.from(seg.segment(s), (x) => x.segment);
  }
  return Array.from(s);
}

export function splitWords(text: string): string[] {
  return text.normalize("NFC").split(/\s+/).filter(Boolean);
}
