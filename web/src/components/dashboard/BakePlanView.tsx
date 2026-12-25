"use client";

import { useState } from "react";
import { shortDate, weekday } from "@/lib/dashboard/format";
import type { BakePlan, Product } from "@/lib/dashboard/types";
import { ForecastChart } from "./ForecastChart";
import { PageHero } from "./PageHero";

const suggested = (i: { counterForecast: number; preOrders: number }) => i.counterForecast + i.preOrders;

/** Tomorrow's bake: Margot suggests counter forecast + pre-orders; staff adjust any number and approve.
 *  Any change after approval withdraws the approval, so the 04:00 bake always matches what was approved. */
export function BakePlanView({ plan, products }: { plan: BakePlan; products: Product[] }) {
  const name = (id: string) => products.find((p) => p.id === id)?.name ?? id;
  const initial = () => Object.fromEntries(plan.items.map((i) => [i.productId, suggested(i)]));
  const [bake, setBake] = useState<Record<string, number>>(initial);
  const [approved, setApproved] = useState(false);
  const [changedAfterApproval, setChangedAfterApproval] = useState(false);
  const [selectedId, setSelectedId] = useState(plan.items[0]?.productId);

  const day = weekday(plan.forDate);
  const selected = plan.items.find((i) => i.productId === selectedId);
  const nextPoint = selected?.history.find((p) => p.date === plan.forDate);
  const totals = plan.items.reduce(
    (t, i) => ({
      baked: t.baked + i.bakedToday,
      forecast: t.forecast + i.counterForecast,
      pre: t.pre + i.preOrders,
      suggested: t.suggested + suggested(i),
      bake: t.bake + (bake[i.productId] ?? 0),
    }),
    { baked: 0, forecast: 0, pre: 0, suggested: 0, bake: 0 },
  );
  const diff = totals.bake - totals.suggested;

  function change(id: string, value: number) {
    const v = Math.max(0, Math.min(999, Math.round(Number.isFinite(value) ? value : 0)));
    setBake((b) => ({ ...b, [id]: v }));
    if (approved) {
      setApproved(false);
      setChangedAfterApproval(true);
    }
  }

  let status = "Your bake matches the suggestion.";
  if (diff !== 0) status = `Your bake is ${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"} than the suggestion.`;
  if (approved) status = `Approved for the ${plan.bakeStartsAt} start. ${status}`;
  else if (changedAfterApproval) status = `You changed the plan after approving it, so it needs approving again. ${status}`;

  return (
    <>
      <PageHero
        title={`${day}\u2019s bake`}
        summary={
          <p>
            Margot&rsquo;s suggestion is the counter forecast plus pre-orders. Change any number, then approve it for the {plan.bakeStartsAt} start.
          </p>
        }
        aside={
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setBake(initial());
                setApproved(false);
                setChangedAfterApproval(false);
              }}
              className="inline-flex min-h-13 items-center rounded-full border border-on px-7 text-[17px] hover:bg-on/10"
            >
              Reset to suggestion
            </button>
            <button
              type="button"
              aria-pressed={approved}
              onClick={() => {
                setApproved(true);
                setChangedAfterApproval(false);
              }}
              className="inline-flex min-h-13 items-center rounded-full bg-on px-8 text-[17px] text-terra hover:bg-white"
            >
              {approved ? "Approved" : "Approve plan"}
            </button>
          </div>
        }
      />

      <div className="band">
        <div className="wrap grid gap-14 xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-16">
          <section aria-label={`${day}'s bake plan`} className="min-w-0">
            {plan.items.length === 0 ? (
              <p className="border-y border-[#dcc6bc] py-6">No products to plan yet.</p>
            ) : (
              <div className="overflow-x-auto" tabIndex={0} aria-label="Bake plan table, scrolls sideways">
                <table className="w-full min-w-[720px] border-collapse text-[16px]">
                  <thead className="text-[15px]">
                    <tr className="border-b border-[#dcc6bc] align-bottom">
                      <th scope="col" className="sticky left-0 z-10 bg-cream py-3 pr-3 text-left font-normal">Item</th>
                      <th scope="col" className="py-3 pr-3 text-right font-normal">Baked today</th>
                      <th scope="col" className="py-3 pr-3 text-right font-normal">Counter<br />forecast</th>
                      <th scope="col" className="py-3 pr-3 text-right font-normal">Pre-orders</th>
                      <th scope="col" className="py-3 pr-3 text-right font-normal">Suggested</th>
                      <th scope="col" className="py-3 text-right font-normal">Your bake</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.items.map((i) => {
                      const isSelected = i.productId === selectedId;
                      return (
                        <tr key={i.productId} className="border-b border-[#dcc6bc]">
                          <th scope="row" className="sticky left-0 z-10 bg-cream py-2 pr-3 text-left font-normal">
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setSelectedId(i.productId)}
                              className={`min-h-11 max-w-36 text-left font-display sm:max-w-none focus-visible:-outline-offset-3 text-[18px] underline-offset-[6px] hover:underline ${isSelected ? "underline decoration-2" : ""}`}
                            >
                              {name(i.productId)}
                            </button>
                          </th>
                          <td className="pr-3 text-right tabular-nums">{i.bakedToday}</td>
                          <td className="pr-3 text-right tabular-nums">{i.counterForecast}</td>
                          <td className="pr-3 text-right tabular-nums">{i.preOrders}</td>
                          <td className="pr-3 text-right tabular-nums">{suggested(i)}</td>
                          <td className="py-2">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                aria-label={`One fewer ${name(i.productId)}`}
                                onClick={() => change(i.productId, (bake[i.productId] ?? 0) - 1)}
                                className="size-11 rounded-full border border-terra-dark text-[20px] hover:bg-[#f1e7e1]"
                              >
                                &minus;
                              </button>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={999}
                                value={bake[i.productId] ?? 0}
                                onChange={(e) => change(i.productId, e.target.valueAsNumber)}
                                aria-label={`Your bake: ${name(i.productId)}`}
                                className="h-11 w-14 rounded-lg bg-transparent text-center font-display text-[20px] tabular-nums [appearance:textfield] hover:bg-[#f1e7e1] [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                aria-label={`One more ${name(i.productId)}`}
                                onClick={() => change(i.productId, (bake[i.productId] ?? 0) + 1)}
                                className="size-11 rounded-full border border-terra-dark text-[20px] hover:bg-[#f1e7e1]"
                              >
                                +
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="font-display text-[19px]">
                    <tr>
                      <th scope="row" className="sticky left-0 z-10 bg-cream py-4 pr-3 text-left font-normal">Total</th>
                      <td className="pr-3 text-right tabular-nums">{totals.baked}</td>
                      <td className="pr-3 text-right tabular-nums">{totals.forecast}</td>
                      <td className="pr-3 text-right tabular-nums">{totals.pre}</td>
                      <td className="pr-3 text-right tabular-nums">{totals.suggested}</td>
                      <td className="pr-[56px] text-right tabular-nums">{totals.bake}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
            <p className="mt-4" role="status">
              {status}
            </p>
          </section>

          {selected && (
            <section aria-labelledby="item-heading" className="min-w-0">
              <h2 id="item-heading" className="text-[clamp(30px,3.4vw,36px)]">
                {name(selected.productId)}
              </h2>
              {nextPoint && (
                <p className="mt-2 mb-5 text-[16px]">
                  {shortDate(nextPoint.date)}, {nextPoint.forecast} forecast, likely {nextPoint.low} to {nextPoint.high}
                </p>
              )}
              <ForecastChart name={name(selected.productId)} points={selected.history} markDate={plan.forDate} />
              <div className="mt-8 rounded-[20px] bg-[#f1e7e1] p-6 text-[16px] leading-normal">
                <h3 className="font-display text-[21px] tracking-normal">Why Margot suggests {suggested(selected)}</h3>
                {selected.reason.map((r) => (
                  <p key={r} className="mt-2">
                    {r}
                  </p>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
