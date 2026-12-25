import { DashFooter } from "@/components/dashboard/DashFooter";
import { OverviewView } from "@/components/dashboard/OverviewView";
import { SalesByHourChart } from "@/components/dashboard/SalesByHourChart";
import { ShelfList } from "@/components/dashboard/ShelfList";
import { StaffChat } from "@/components/dashboard/StaffChat";
import { Stats } from "@/components/dashboard/Stats";
import { getOverview, getProducts, getStaffChat } from "@/lib/dashboard/data";
import { greeting, longDate, money, moneyWhole, orderTotal, productMap, weekday } from "@/lib/dashboard/format";

// Absolute: this page sits beside the dashboard layout, and a title template only reaches pages below it.
export const metadata = { title: { absolute: "Overview · Staff dashboard" } };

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
      <OverviewView
        title={greeting(overview.now)}
        summary={overview.summary}
        preOrders={overview.preOrders}
        products={products}
        stats={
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
        }
      >
        <div className="wrap grid gap-16 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="grid min-w-0 gap-16">
            <SalesByHourChart hours={overview.salesByHour} focusHour={overview.focusHour} />
            <ShelfList items={overview.shelf} products={byId} />
          </div>
          <div className="min-w-0">
            <StaffChat start={staffChat.start} saved={staffChat.saved} />
          </div>
        </div>
      </OverviewView>

      <DashFooter>
        {longDate(overview.today)}, forecast updated {overview.forecastUpdatedAt}
      </DashFooter>
    </>
  );
}
