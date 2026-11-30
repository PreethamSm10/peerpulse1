export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-8 text-center">
      <h1 className="font-display text-2xl font-bold text-primary">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
