import type { Article } from "@/lib/hero-logic";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <li className="w-[230px] shrink-0 overflow-hidden rounded-[20px] border border-border bg-card">
      <div className="relative h-24" style={{ background: `var(--${article.gradient})` }}>
        <span className="absolute right-4 top-4 size-10 rotate-12 rounded-xl bg-cta/15" />
        <span className="absolute bottom-3 left-4 size-6 rounded-full bg-cta/20" />
      </div>
      <div className="p-4">
        <h3 className="font-display text-sm font-bold leading-snug">{article.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{article.description}</p>
      </div>
    </li>
  );
}
