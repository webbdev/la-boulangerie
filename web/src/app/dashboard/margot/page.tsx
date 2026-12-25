import { AskTopics } from "@/components/dashboard/AskTopics";
import { DashFooter } from "@/components/dashboard/DashFooter";
import { MargotSources } from "@/components/dashboard/MargotSources";
import { MargotView } from "@/components/dashboard/MargotView";
import { getInbox, getOverview } from "@/lib/dashboard/data";
import { longDate } from "@/lib/dashboard/format";

export const metadata = { title: "Margot" };

export default async function MargotPage() {
  const [inbox, overview] = await Promise.all([getInbox(), getOverview()]);

  return (
    <>
      <MargotView inbox={inbox}>
        <div className="wrap mt-20 grid gap-16 lg:grid-cols-2 lg:gap-20">
          <AskTopics topics={inbox.topics} />
          <MargotSources sources={inbox.sources} />
        </div>
      </MargotView>
      <DashFooter>
        {longDate(overview.today)}, forecast updated {overview.forecastUpdatedAt}
      </DashFooter>
    </>
  );
}
