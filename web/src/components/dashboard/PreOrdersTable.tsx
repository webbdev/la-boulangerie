"use client";

import { useEffect, useRef, useState } from "react";
import { money, orderText, orderTotal, weekday } from "@/lib/dashboard/format";
import type { Overview, Product } from "@/lib/dashboard/types";
import { SectionHeading } from "./SectionHeading";

type Props = {
  preOrders: Overview["preOrders"];
  products: Product[];
  confirmed: ReadonlySet<string>;
  onConfirm: (id: string) => void;
};

/** Tomorrow's pre-orders, each with a Confirm button until it is confirmed. */
export function PreOrdersTable({ preOrders, products, confirmed, onConfirm }: Props) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const [announce, setAnnounce] = useState("");
  const [lastId, setLastId] = useState<string>();
  const lastStatus = useRef<HTMLSpanElement>(null);

  // Confirm disappears once pressed; keep keyboard focus in its row instead of losing it.
  useEffect(() => {
    if (lastId) lastStatus.current?.focus();
  }, [lastId]);

  return (
    <section aria-labelledby="preorders-heading">
      <SectionHeading id="preorders-heading" title={`Pre-orders for ${weekday(preOrders.date)}`}>
        Orders close at {preOrders.ordersCloseAt}, collection from {preOrders.collectFrom}
      </SectionHeading>
      {preOrders.orders.length === 0 ? (
        <p className="border-y border-[#dcc6bc] py-6">No pre-orders for {weekday(preOrders.date)} yet.</p>
      ) : (
        <div className="-mx-[max(5vw,16px)] overflow-x-auto px-[max(5vw,16px)]" tabIndex={0} aria-label="Pre-orders table, scrolls sideways">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="text-[15px]">
              <tr className="border-b border-[#dcc6bc]">
                {["Collect", "Customer", "Order", "Via", "Total", "Status"].map((h) => (
                  <th key={h} scope="col" className="py-3 pr-4 font-normal">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preOrders.orders.map((o) => (
                <tr key={o.id} className="border-b border-[#dcc6bc]">
                  <td className="py-3.5 pr-4">{o.collectAt}</td>
                  <th scope="row" className="py-3.5 pr-4 font-normal">
                    {o.customer}
                  </th>
                  <td className="py-3.5 pr-4">{orderText(o, byId)}</td>
                  <td className="py-3.5 pr-4">{o.via === "phone" ? "Phone" : "Email"}</td>
                  <td className="py-3.5 pr-4">{money(orderTotal(o, byId))}</td>
                  <td className="py-2 pr-0">
                    {confirmed.has(o.id) ? (
                      <span ref={o.id === lastId ? lastStatus : undefined} tabIndex={-1}>
                        Confirmed
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="inline-flex min-h-11 items-center rounded-full bg-terra px-6 text-[16px] text-on hover:bg-terra-dark"
                        aria-label={`Confirm ${o.customer}'s order`}
                        onClick={() => {
                          onConfirm(o.id);
                          setLastId(o.id);
                          setAnnounce(`${o.customer}'s order confirmed.`);
                        }}
                      >
                        Confirm
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
