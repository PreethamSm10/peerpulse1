const avatars = [
  { color: "av-2", style: "left-4 top-6", label: "A" },
  { color: "av-3", style: "right-6 top-2", label: "M" },
  { color: "av-4", style: "bottom-4 left-10", label: "R" },
];

export function SplashArt() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-64 w-full max-w-[320px]">
      <div className="absolute left-8 top-12 h-36 w-28 -rotate-12 rounded-[20px] shadow-xl" style={{ background: "var(--grad-2)" }} />
      <div className="absolute right-8 top-10 h-36 w-28 rotate-12 rounded-[20px] shadow-xl" style={{ background: "var(--grad-3)" }} />
      <div className="absolute left-1/2 top-6 flex h-44 w-32 -translate-x-1/2 flex-col justify-end gap-2 rounded-[20px] p-3 shadow-2xl" style={{ background: "var(--grad-1)" }}>
        <span className="h-2 w-16 rounded-full bg-cta/60" />
        <span className="h-2 w-10 rounded-full bg-cta/40" />
      </div>
      <div className="absolute bottom-6 right-12 h-14 w-24 rotate-6 rounded-2xl shadow-xl" style={{ background: "var(--grad-4)" }} />
      {avatars.map((a) => (
        <span key={a.label} className={`absolute flex size-11 items-center justify-center rounded-full border-2 border-background font-display font-bold text-on-light ${a.style}`} style={{ background: `var(--${a.color})` }}>
          {a.label}
        </span>
      ))}
    </div>
  );
}
