/** Shown while a dashboard page loads its data. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite">
      <div className="bg-terra px-[max(5vw,16px)] py-12 text-on">
        <div className="wrap">
          <div className="h-14 w-72 max-w-full animate-pulse rounded-full bg-on/20" />
          <div className="mt-6 h-5 w-96 max-w-full animate-pulse rounded-full bg-on/15" />
        </div>
      </div>
      <div className="band">
        <div className="wrap grid gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-full bg-[#f1e7e1]" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading the dashboard…</span>
    </div>
  );
}
