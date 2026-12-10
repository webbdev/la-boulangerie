"use client";

import { useState, useSyncExternalStore } from "react";
import { API_URL, type OrderInput, type OrderResult } from "@/lib/api";

const field =
  "min-h-12 rounded-none border-0 border-b border-terra-dark bg-transparent py-3 text-base text-terra-dark outline-offset-2 placeholder:text-terra-dark/50";

const noop = () => () => {};

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Pre-order form. Posts to FastAPI POST /orders. */
export function OrderForm({ items }: { items: string[] }) {
  // Computed in the browser only (prerendered HTML has no date baked in).
  const defaultDay = useSyncExternalStore(noop, tomorrow, () => "");
  const [state, setState] = useState<{ kind: "idle" | "sending" | "done" | "error"; msg?: string }>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: OrderInput = {
      name: String(fd.get("name")).trim(),
      phone: String(fd.get("phone")).trim(),
      item: String(fd.get("item")),
      pickup_date: String(fd.get("pickup_date")),
      notes: String(fd.get("notes") ?? "").trim() || undefined,
    };
    setState({ kind: "sending" });
    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail?.[0]?.msg ?? data?.detail ?? "Something went wrong");
      const order = data as OrderResult;
      setState({ kind: "done", msg: `Thanks ${body.name}! Order #${order.id}: ${body.item}, ready from opening on ${order.pickup_date}.` });
      e.currentTarget?.reset();
    } catch (err) {
      setState({
        kind: "error",
        msg:
          err instanceof TypeError
            ? "We couldn't reach the ordering service. Is the API running? Please call us instead."
            : String((err as Error).message),
      });
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-[18px]">
      <div className="grid gap-[18px] sm:grid-cols-2">
        <label className="grid gap-1.5 text-[15px]">
          Name
          <input name="name" required autoComplete="name" maxLength={80} className={field} />
        </label>
        <label className="grid gap-1.5 text-[15px]">
          Phone
          <input name="phone" type="tel" required autoComplete="tel" maxLength={30} className={field} />
        </label>
      </div>
      <div className="grid gap-[18px] sm:grid-cols-2">
        <label className="grid gap-1.5 text-[15px]">
          Item
          <select name="item" className={field}>
            {items.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-[15px]">
          Pickup day
          <input key={defaultDay} name="pickup_date" type="date" required defaultValue={defaultDay} min={defaultDay || undefined} className={field} />
        </label>
      </div>
      <label className="grid gap-1.5 text-[15px]">
        Message
        <textarea name="notes" rows={2} maxLength={500} placeholder="Slicing, a message on the cake, allergies…" className={field} />
      </label>
      <div>
        <button type="submit" disabled={state.kind === "sending"} className="pill pill-solid disabled:opacity-60">
          {state.kind === "sending" ? "Sending…" : "Reserve my order"}
        </button>
      </div>
      {state.msg && (
        <p role="status" className={`m-0 px-[18px] py-4 ${state.kind === "error" ? "border border-terra" : "bg-terra text-on"}`}>
          {state.msg}
        </p>
      )}
    </form>
  );
}
