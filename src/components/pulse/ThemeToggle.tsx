import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.classList.contains("light")), []);
  const toggle = () => {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try { localStorage.setItem("pp-theme", next ? "light" : "dark"); } catch { /* ignore */ }
  };
  return (
    <button type="button" onClick={toggle} aria-label={light ? "Switch to dark mode" : "Switch to light mode"} className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card hover:bg-secondary">
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
