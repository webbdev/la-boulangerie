import { DashFooter } from "@/components/dashboard/DashFooter";
import { PageHero } from "@/components/dashboard/PageHero";
import { PreOrdersTable } from "@/components/dashboard/PreOrdersTable";
import { SalesByHourChart } from "@/components/dashboard/SalesByHourChart";
import { ShelfList } from "@/components/dashboard/ShelfList";
import { StaffChat } from "@/components/dashboard/StaffChat";
import { Stats } from "@/components/dashboard/Stats";
import { getOverview, getProducts, getStaffChat } from "@/lib/dashboard/data";
import { greeting, longDate, money, moneyWhole, orderTotal, productMap, weekday } from "@/lib/dashboard/format";

export const metadata = { title: "Overview" };

export default async function OverviewPage() {
  const [overview, products, staffChat] = await Promise.all([getOverview(), getProducts(), getStaffChat()]);
  const byId = productMap(products);

  const taken = overview.salesByHour.filter((h) => h.kind === "taken").reduce((s, h) => s + h.amount, 0);
  const expected = overview.salesByHour.reduce((s, h) => s + h.amount, 0);
  const vsLastWeek = taken - overview.lastWeekTakenByNow;
  const orders = overview.preOrders.orders;
  const toCollect = orders.reduce((s, o) => s + orderTotal(o, byId), 0);

  return (
    <>
      <PageHero title={greeting(overview.now)} summary={overview.summary}>
        <Stats
          items={[
            {
              label: `Taken by ${overview.now}`,
              value: moneyWhole(taken),
              note: `${moneyWhole(Math.abs(vsLastWeek))} ${vsLastWeek >= 0 ? "more" : "less"} than last ${weekday(overview.today)}`,
            },
            { label: "Expected by close", value: moneyWhole(expected), note: `Forecast, updated ${overview.forecastUpdatedAt}` },
            {
              label: "Orders at the counter",
              value: String(overview.counterOrders),
              note: `${money(overview.counterOrders ? taken / overview.counterOrders : 0)} average`,
            },
            { label: "Pre-orders for tomorrow", value: String(orders.length), note: `${money(toCollect)} to collect` },
          ]}
        />
      </PageHero>

      <div className="band">
        <div className="wrap grid gap-16 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
          <div className="grid min-w-0 gap-16">
            <SalesByHourChart hours={overview.salesByHour} focusHour={overview.focusHour} />
            <ShelfList items={overview.shelf} products={byId} />
          </div>
          <div className="min-w-0">
            <StaffChat start={staffChat.start} saved={staffChat.saved} />
          </div>
        </div>
        <div className="wrap mt-20">
          <PreOrdersTable preOrders={overview.preOrders} products={products} />
        </div>
      </div>

      <DashFooter>
        {longDate(overview.today)}, forecast updated {overview.forecastUpdatedAt}
      </DashFooter>
    </>
  );
}
