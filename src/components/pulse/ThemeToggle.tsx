import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Btn } from "./Btn";

export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.classList.contains("light")), []);
  const toggle = () => {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("pp-theme", next ? "light" : "dark");
    } catch {
      /* ignore */
    }
  };
  return (
    <Btn
      variant="secondary"
      type="button"
      onClick={toggle}
      title={light ? "Switch to dark mode" : "Switch to light mode"}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      className="size-10 shrink-0 p-0"
    >
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </Btn>
  );
}
