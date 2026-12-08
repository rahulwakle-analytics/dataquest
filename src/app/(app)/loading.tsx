export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse px-4 py-10 sm:px-6 lg:px-10" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-32 rounded bg-surface" />
      <div className="mt-4 h-8 w-2/3 max-w-lg rounded bg-surface" />
      <div className="mt-3 h-4 w-1/2 max-w-md rounded bg-surface" />
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-40 rounded-2xl border border-border bg-card" />
        ))}
      </div>
    </div>
  );
}
