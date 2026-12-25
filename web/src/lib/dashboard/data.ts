// Data access for the staff dashboard. Today it returns sample data from mock.ts;
// in the API step each function becomes a call to the FastAPI /dashboard routes.
// Pages call these and never import mock.ts directly.

import { getContent } from "@/lib/content";
import { BAKE_PLAN, INBOX, OVERVIEW, PRODUCTS, SAVED_ANSWERS, STAFF_CHAT_START } from "./mock";
import type { BakePlan, MargotInbox, Overview, Product } from "./types";

/** Prices come from Sanity, matched by name. A product Sanity doesn't have keeps its sample price. */
export async function getProducts(): Promise<Product[]> {
  const { menu } = await getContent();
  const prices = new Map(menu.flatMap((c) => c.items ?? []).map((i) => [i.name, i.price]));
  return PRODUCTS.map((p) => ({ ...p, price: prices.get(p.name) ?? p.price }));
}

export async function getOverview(): Promise<Overview> {
  return OVERVIEW;
}

export async function getBakePlan(): Promise<BakePlan> {
  return BAKE_PLAN;
}

export async function getInbox(): Promise<MargotInbox> {
  return INBOX;
}

export async function getStaffChat() {
  return { start: STAFF_CHAT_START, saved: SAVED_ANSWERS };
}
