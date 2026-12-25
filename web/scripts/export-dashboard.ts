// Copies the sample numbers from mock.ts into the API, so Margot and the screens use the same data.
// Run from web/ after every change to mock.ts:  npx tsx scripts/export-dashboard.ts
import { writeFileSync } from "node:fs";
import { orderText, orderTotal, productMap } from "../src/lib/dashboard/format";
import { BAKE_PLAN, OVERVIEW, PRODUCTS } from "../src/lib/dashboard/mock";

const byId = productMap(PRODUCTS);
const name = (id: string) => byId.get(id)?.name ?? id;
const sum = (kinds: string[]) => OVERVIEW.salesByHour.filter((h) => kinds.includes(h.kind)).reduce((s, h) => s + h.amount, 0);

const data = {
  today: OVERVIEW.today,
  now: OVERVIEW.now,
  taken_so_far_gbp: sum(["taken"]),
  taken_by_now_last_week_gbp: OVERVIEW.lastWeekTakenByNow,
  expected_by_close_gbp: sum(["taken", "forecast"]),
  counter_orders: OVERVIEW.counterOrders,
  sales_by_hour: OVERVIEW.salesByHour,
  shelf: OVERVIEW.shelf.map(({ productId, ...s }) => ({ item: name(productId), ...s })),
  pre_orders_for_tomorrow: OVERVIEW.preOrders.orders.map((o) => ({
    collect_at: o.collectAt,
    customer: o.customer,
    order: orderText(o, byId),
    total_gbp: Number(orderTotal(o, byId).toFixed(2)),
    confirmed: o.confirmed,
  })),
  bake_plan_for_tomorrow: BAKE_PLAN.items.map((i) => ({
    item: name(i.productId),
    baked_today: i.bakedToday,
    counter_forecast: i.counterForecast,
    pre_orders: i.preOrders,
    suggested: i.counterForecast + i.preOrders,
  })),
};

writeFileSync(new URL("../../api/app/dashboard.json", import.meta.url), JSON.stringify(data, null, 2) + "\n");
console.log("Wrote api/app/dashboard.json");
