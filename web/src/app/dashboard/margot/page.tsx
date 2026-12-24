import { AskTopics } from "@/components/dashboard/AskTopics";
import { DashFooter } from "@/components/dashboard/DashFooter";
import { MargotInbox } from "@/components/dashboard/MargotInbox";
import { MargotSources } from "@/components/dashboard/MargotSources";
import { PageHero } from "@/components/dashboard/PageHero";
import { getInbox, getOverview } from "@/lib/dashboard/data";
import { longDate } from "@/lib/dashboard/format";

export const metadata = { title: "Margot" };

const WORDS = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export default async function MargotPage() {
  const [inbox, overview] = await Promise.all([getInbox(), getOverview()]);
  const passed = inbox.topics.reduce((n, t) => n + t.passed, 0);
  const answered = inbox.topics.reduce((n, t) => n + t.answered, 0);
  const waiting = inbox.chats.filter((c) => c.status === "waiting").length;
  const waitingText = waiting === 0 ? "None are waiting." : `${WORDS[waiting] ?? waiting} ${waiting === 1 ? "is" : "are"} still waiting.`;

  return (
    <>
      <PageHero
        title={"Margot\u2019s chats"}
        summary={
          <p>
            {inbox.weekTotal} customers asked something on the site this week. Margot answered {answered} herself and passed {passed} to you.{" "}
            {waitingText}
          </p>
        }
      />
      <div className="band">
        <div className="wrap">
          <MargotInbox initial={inbox.chats} />
        </div>
        <div className="wrap mt-20 grid gap-16 lg:grid-cols-2 lg:gap-20">
          <AskTopics topics={inbox.topics} />
          <MargotSources sources={inbox.sources} />
        </div>
      </div>
      <DashFooter>
        {longDate(overview.today)}, forecast updated {overview.forecastUpdatedAt}
      </DashFooter>
    </>
  );
}
