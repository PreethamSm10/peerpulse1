import { Check, Heart, Mail, Star } from "lucide-react";

const avatars = [
  { color: "av-2", pos: "left-[18%] top-[6%]", label: "A" },
  { color: "av-1", pos: "right-[6%] top-[38%]", label: "M" },
  { color: "av-4", pos: "left-[6%] bottom-[18%]", label: "R" },
];

export function SplashArt() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[300px]">
      <div className="absolute inset-[12%] rounded-full bg-primary/10 blur-2xl" />

      {/* phone */}
      <div className="absolute left-1/2 top-[14%] h-[70%] w-[44%] -translate-x-1/2 -rotate-6 rounded-[28px] p-2 shadow-2xl" style={{ background: "var(--grad-4)" }}>
        <div className="flex h-full flex-col items-center justify-center gap-3 rounded-[22px]" style={{ background: "var(--grad-5)" }}>
          <span className="flex size-16 items-center justify-center rounded-full bg-highlight text-on-light shadow-lg">
            <Heart size={30} fill="currentColor" />
          </span>
          <span className="h-2 w-16 rounded-full bg-cta/70" />
          <span className="h-2 w-10 rounded-full bg-cta/40" />
          <span className="mt-1 flex gap-1 text-highlight">
            <Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" />
          </span>
        </div>
      </div>

      {/* chat bubble */}
      <div className="absolute right-[4%] top-[8%] flex h-12 w-24 rotate-3 items-center justify-center gap-1.5 rounded-2xl shadow-xl" style={{ background: "var(--grad-1)" }}>
        {[0, 1, 2, 3].map((i) => <span key={i} className="size-2 rounded-full bg-cta" />)}
        <span className="absolute -bottom-2 left-4 size-4 rotate-45 rounded-sm" style={{ background: "var(--grad-1)" }} />
      </div>

      {/* check tile */}
      <div className="absolute left-[4%] top-[34%] flex size-14 -rotate-12 items-center justify-center rounded-2xl bg-success text-on-light shadow-xl">
        <Check size={28} strokeWidth={3} />
      </div>

      {/* envelope */}
      <div className="absolute bottom-[10%] right-[10%] flex h-12 w-16 rotate-12 items-center justify-center rounded-xl text-on-light shadow-xl" style={{ background: "var(--grad-4)" }}>
        <Mail size={24} />
      </div>

      {avatars.map((a) => (
        <span key={a.label} className={`absolute flex size-11 items-center justify-center rounded-full border-2 border-background font-display font-bold text-on-light shadow-lg ${a.pos}`} style={{ background: `var(--${a.color})` }}>
          {a.label}
        </span>
      ))}
    </div>
  );
}
