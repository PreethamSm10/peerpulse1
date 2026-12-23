import { BookOpen, HeartPulse, MapPinned, PlugZap, HandHeart } from "lucide-react";
import type { Category } from "@/lib/pulse-types";

const art = {
  "Academic Assistance": { Icon: BookOpen, tone: "category-academic", label: "Study together" },
  "Equipment and Resources": {
    Icon: PlugZap,
    tone: "category-equipment",
    label: "Share a resource",
  },
  "Health and First Aid": { Icon: HeartPulse, tone: "category-health", label: "Care on campus" },
  "Campus Navigation": { Icon: MapPinned, tone: "category-navigation", label: "Find your way" },
  "General Assistance": { Icon: HandHeart, tone: "category-general", label: "Lend a hand" },
};

export function CategoryArt({ category }: { category: Category }) {
  const { Icon, tone, label } = art[category];
  return (
    <div className={`category-art ${tone}`} aria-hidden="true">
      <span className="category-art-orbit" />
      <Icon size={52} strokeWidth={1.5} />
      <span className="absolute bottom-3 left-4 text-xs font-semibold">{label}</span>
      <span className="absolute right-4 top-3 text-xs font-semibold">PEERPULSE</span>
    </div>
  );
}
