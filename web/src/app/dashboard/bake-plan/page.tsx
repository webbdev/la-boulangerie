import { BakePlanView } from "@/components/dashboard/BakePlanView";
import { DashFooter } from "@/components/dashboard/DashFooter";
import { getBakePlan, getOverview, getProducts } from "@/lib/dashboard/data";
import { longDate } from "@/lib/dashboard/format";

export const metadata = { title: "Bake plan" };

export default async function BakePlanPage() {
  const [plan, products, overview] = await Promise.all([getBakePlan(), getProducts(), getOverview()]);
  return (
    <>
      <BakePlanView plan={plan} products={products} />
      <DashFooter>
        {longDate(overview.today)}, forecast updated {plan.forecastUpdatedAt}
      </DashFooter>
    </>
  );
}
