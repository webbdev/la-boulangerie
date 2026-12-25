import type { MargotSource } from "@/lib/dashboard/types";
import { SectionHeading } from "./SectionHeading";

/** The data Margot can answer from, and where each comes from. */
export function MargotSources({ sources }: { sources: MargotSource[] }) {
  return (
    <section aria-labelledby="sources-heading">
      <SectionHeading id="sources-heading" title="What Margot can use" />
      <dl className="border-t border-[#dcc6bc]">
        {sources.map((s) => (
          <div key={s.name} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-[#dcc6bc] py-3.5">
            <dt>{s.name}</dt>
            <dd>{s.source}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
