// Formatting helpers shared by the dashboard pages and components.

import type { IsoDate, PreOrder, Product } from "./types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const gbpWhole = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

/** £3.20 */
export const money = (n: number) => gbp.format(n);
/** £1,404 */
export const moneyWhole = (n: number) => gbpWhole.format(n);
/** 07 for 7 */
export const hourLabel = (h: number) => String(h).padStart(2, "0");

const day = (iso: IsoDate, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(`${iso}T12:00:00Z`));
/** Thursday 21 January 2027 */
export const longDate = (iso: IsoDate) => `${day(iso, { weekday: "long" })} ${day(iso, { day: "numeric", month: "long", year: "numeric" })}`;
/** Friday */
export const weekday = (iso: IsoDate) => day(iso, { weekday: "long" });
/** Fri 22 January */
export const shortDate = (iso: IsoDate) => day(iso, { weekday: "short", day: "numeric", month: "long" });
/** F */
export const weekdayInitial = (iso: IsoDate) => day(iso, { weekday: "narrow" });

/** "Good morning" before 12:00, "Good afternoon" until 18:00, then "Good evening". */
export function greeting(now: string): string {
  const h = Number(now.slice(0, 2));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

const WORDS = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
/** "Three" for 3, to start a sentence; figures above twelve. */
export const countWord = (n: number) => WORDS[n] ?? String(n);

export function productMap(products: Product[]): Map<string, Product> {
  return new Map(products.map((p) => [p.id, p]));
}

export function orderTotal(order: PreOrder, products: Map<string, Product>): number {
  return order.lines.reduce((sum, l) => sum + l.quantity * (products.get(l.productId)?.price ?? 0), 0);
}

/** "1 olive and rosemary sourdough, 2 baguettes" */
export function orderText(order: PreOrder, products: Map<string, Product>): string {
  return order.lines
    .map((l) => {
      const name = (products.get(l.productId)?.name ?? l.productId).toLowerCase();
      return `${l.quantity} ${l.quantity === 1 ? name : plural(name)}`;
    })
    .join(", ");
}

function plural(name: string): string {
  if (name.endsWith("loaf")) return `${name.slice(0, -4)}loaves`;
  if (name === "pain au chocolat") return "pains au chocolat";
  if (name.endsWith("sourdough")) return `${name} loaves`;
  if (name.startsWith("classic ")) return plural(name.slice(8));
  return `${name}s`;
}
