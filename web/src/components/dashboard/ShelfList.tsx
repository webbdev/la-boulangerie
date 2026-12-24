import Link from "next/link";
import type { Product, ShelfItem } from "@/lib/dashboard/types";
import { ACTUAL, ATTENTION, TRACK } from "./colors";
import { Legend } from "./Legend";
import { SectionHeading } from "./SectionHeading";

function outlookText(item: ShelfItem): string {
  if (item.outlook.kind === "sells-out") return `Gone by about ${item.outlook.at}`;
  if (item.outlook.kind === "left-over") return `About ${item.outlook.count} left over`;
  return "Lasts until close";
}

/** What's left of today's bake, and when each item should sell out. Gold marks likely leftovers. */
export function ShelfList({ items, products }: { items: ShelfItem[]; products: Map<string, Product> }) {
  return (
    <section aria-labelledby="shelf-heading">
      <SectionHeading id="shelf-heading" title="On the shelf now">
        <Link href="/dashboard/bake-plan" className="underline underline-offset-4 hover:no-underline">
          Plan tomorrow&rsquo;s bake
        </Link>
      </SectionHeading>
      {items.length === 0 ? (
        <p className="border-y border-[#dcc6bc] py-6">Nothing on the shelf yet. Today&rsquo;s bake appears here once it&rsquo;s logged.</p>
      ) : (
        <ul className="border-t border-[#dcc6bc]">
          {items.map((item) => {
            const leftOver = item.outlook.kind === "left-over";
            return (
              <li
                key={item.productId}
                className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-[#dcc6bc] py-3.5 sm:grid-cols-[minmax(10em,1.2fr)_1.2fr_7.5em_10em]"
              >
                <span className="font-display text-[18px]">{products.get(item.productId)?.name ?? item.productId}</span>
                <span className="order-3 col-span-2 h-2 sm:order-none sm:col-span-1" aria-hidden="true" style={{ background: TRACK }}>
                  <span className="block h-full" style={{ width: `${(item.left / item.baked) * 100}%`, background: leftOver ? ATTENTION : ACTUAL }} />
                </span>
                <span className="text-right text-[16px] sm:text-left">
                  {item.left} of {item.baked} left
                </span>
                <span className="order-4 col-span-2 text-[15px] sm:order-none sm:col-span-1">
                  {outlookText(item)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <Legend
        items={[
          { label: "Should sell today", color: ACTUAL },
          { label: "Likely left over", color: ATTENTION },
        ]}
      />
    </section>
  );
}
