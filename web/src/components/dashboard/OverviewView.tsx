"use client";

import { useState, type ReactNode } from "react";
import { countWord } from "@/lib/dashboard/format";
import type { Overview, Product } from "@/lib/dashboard/types";
import { PageHero } from "./PageHero";
import { PreOrdersTable } from "./PreOrdersTable";

function pendingText(n: number): string {
  if (n === 0) return "Every pre-order for tomorrow is confirmed.";
  return `${countWord(n)} ${n === 1 ? "pre-order still needs" : "pre-orders still need"} confirming.`;
}

type Props = {
  title: string;
  summary: string;
  stats: ReactNode;
  preOrders: Overview["preOrders"];
  products: Product[];
  children: ReactNode;
};

/** Overview page frame. It holds which pre-orders are confirmed, so the summary at the top and
 *  the table at the bottom always agree. In the demo, confirming changes this page only. */
export function OverviewView({ title, summary, stats, preOrders, products, children }: Props) {
  const [confirmed, setConfirmed] = useState(() => new Set(preOrders.orders.filter((o) => o.confirmed).map((o) => o.id)));
  const pending = preOrders.orders.filter((o) => !confirmed.has(o.id)).length;

  return (
    <>
      <PageHero title={title} summary={`${summary} ${pendingText(pending)}`}>
        {stats}
      </PageHero>
      <div className="band">
        {children}
        <div className="wrap mt-20">
          <PreOrdersTable
            preOrders={preOrders}
            products={products}
            confirmed={confirmed}
            onConfirm={(id) => setConfirmed((s) => new Set(s).add(id))}
          />
        </div>
      </div>
    </>
  );
}
