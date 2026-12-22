/** Ba vạch sóng nhỏ tự vẽ (thay icon loa). Chuyển động khi đang phát, nằm phẳng khi tắt. */
export function SoundWaves({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden className={`inline-flex h-[14px] items-end gap-[3px] ${className}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`block w-[2px] origin-bottom rounded-full bg-current ${on ? "eq-bar" : ""}`}
          style={{
            height: 14,
            transform: on ? undefined : "scaleY(0.18)",
            animationDelay: `${i * -0.35}s`,
            animationDuration: `${0.9 + i * 0.22}s`,
            transition: "transform 300ms var(--ease-cinema)",
          }}
        />
      ))}
    </span>
  );
}
