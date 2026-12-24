// Data access for the staff dashboard. Today it returns sample data from mock.ts;
// in the API step each function becomes a call to the FastAPI /dashboard routes.
// Pages call these and never import mock.ts directly.

import { BAKE_PLAN, INBOX, OVERVIEW, PRODUCTS, SAVED_ANSWERS, STAFF_CHAT_START } from "./mock";
import type { BakePlan, MargotInbox, Overview, Product } from "./types";

export async function getProducts(): Promise<Product[]> {
  return PRODUCTS;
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
