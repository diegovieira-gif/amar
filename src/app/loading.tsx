export default function Loading() {
  return (
    <div
      className="flex flex-1 flex-col gap-4 pb-32 pt-24"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Carregando…</span>
      <div className="h-8 w-2/3 animate-pulse rounded-xl motion-reduce:animate-none" style={{ backgroundColor: "var(--border-soft)" }} />
      <div className="h-4 w-1/2 animate-pulse rounded-lg motion-reduce:animate-none" style={{ backgroundColor: "var(--border-soft)" }} />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-20 w-full animate-pulse rounded-2xl motion-reduce:animate-none"
          style={{ backgroundColor: "var(--border-soft)" }}
        />
      ))}
    </div>
  );
}
