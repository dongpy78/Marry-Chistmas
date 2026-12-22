import { giftConfig } from "@/config/gift.config";
import { Experience } from "@/experience/Experience";

export default function Page() {
  const c = giftConfig;
  return (
    <>
      <Experience />
      {/* Khi JavaScript bị tắt: một trang tĩnh với lời chúc và lá thư (ANIMATION_SPEC §13). */}
      <noscript>
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            overflowY: "auto",
            background: "#081525",
            color: "#FFF5E6",
            padding: "48px 24px",
            fontFamily: "var(--font-body), system-ui, sans-serif",
            lineHeight: 1.6,
          }}
        >
          <div style={{ maxWidth: 520, margin: "0 auto" }}>
            <h1 lang="en" style={{ fontFamily: "var(--font-display), serif", fontStyle: "italic", fontSize: 48, color: "#E8C887", margin: 0 }}>
              {c.finale.title} {c.year}
            </h1>
            <p>{c.intro.lines.join(" ")}</p>
            <p>{c.tree.message}</p>
            <ul>
              {c.wishes.items.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <div style={{ fontFamily: "var(--font-script), cursive", fontSize: 22, marginTop: 32 }}>
              {c.letter.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {c.letter.signature ? <p style={{ textAlign: "right" }}>{c.letter.signature}</p> : null}
            </div>
            <p lang="en" style={{ marginTop: 32 }}>
              {c.finale.dedication}
            </p>
            <p>{c.finale.message}</p>
          </div>
        </div>
      </noscript>
    </>
  );
}
