"use client";

/** Shown when a dashboard page can't load its data, for example while the API is waking up. */
export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="band" role="alert">
      <div className="wrap max-w-[40em]">
        <h1 className="text-[clamp(36px,5vw,56px)]">Couldn&rsquo;t load the dashboard</h1>
        <p className="mt-4">
          The data service may be waking up, which can take up to a minute. Try again in a moment.
        </p>
        <button type="button" onClick={reset} className="pill pill-solid mt-6">
          Try again
        </button>
      </div>
    </section>
  );
}
