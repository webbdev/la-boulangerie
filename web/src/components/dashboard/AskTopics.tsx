import type { AskTopic } from "@/lib/dashboard/types";
import { ACTUAL, ATTENTION } from "./colors";
import { Legend } from "./Legend";
import { SectionHeading } from "./SectionHeading";

/** What customers asked this week: answered by Margot (terracotta) or passed to staff (gold). */
export function AskTopics({ topics }: { topics: AskTopic[] }) {
  const max = Math.max(1, ...topics.map((t) => t.answered + t.passed));
  return (
    <section aria-labelledby="topics-heading">
      <SectionHeading id="topics-heading" title="What people ask" />
      <ul className="border-t border-[#dcc6bc]">
        {topics.map((t) => (
          <li key={t.topic} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-[#dcc6bc] py-3.5 sm:grid-cols-[11em_1fr_2.5em]">
            <span>{t.topic}</span>
            <span className="order-3 col-span-2 flex h-3 gap-px sm:order-none sm:col-span-1" aria-hidden="true">
              <span style={{ width: `${(t.answered / max) * 100}%`, background: ACTUAL }} />
              {t.passed > 0 && <span style={{ width: `${(t.passed / max) * 100}%`, background: ATTENTION }} />}
            </span>
            <span className="text-right tabular-nums">
              {t.answered + t.passed}
              <span className="sr-only">
                {" "}
                questions: {t.answered} answered by Margot, {t.passed} passed to you
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Legend
        items={[
          { label: "Answered by Margot", color: ACTUAL },
          { label: "Passed to you", color: ATTENTION },
        ]}
      />
    </section>
  );
}
