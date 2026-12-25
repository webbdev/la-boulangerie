// Types for the staff dashboard. Shaped like the future /dashboard API responses,
// so swapping mock.ts for API calls in data.ts leaves the pages unchanged.

export type Gbp = number; // pounds, e.g. 3.2 for £3.20
export type Time = string; // "HH:MM", Europe/London
export type IsoDate = string; // "YYYY-MM-DD"

export type Product = { id: string; name: string; price: Gbp };

/* Overview */

export type HourSales = {
  hour: number; // 7 = 07:00 to 08:00
  amount: Gbp;
  kind: "taken" | "forecast";
};

export type ShelfItem = {
  productId: string;
  baked: number;
  left: number;
  /** "sells-out": gone by soldOutAt. "lasts": sells until close. "left-over": about leftOver unsold. */
  outlook: { kind: "sells-out"; at: Time } | { kind: "lasts" } | { kind: "left-over"; count: number };
};

export type PreOrderLine = { productId: string; quantity: number };

export type PreOrder = {
  id: string;
  collectAt: Time;
  customer: string;
  lines: PreOrderLine[];
  via: "phone" | "email";
  confirmed: boolean;
};

export type Overview = {
  today: IsoDate;
  now: Time;
  hours: { open: Time; close: Time };
  /** About the shelf only; the page adds how many pre-orders still need confirming. */
  summary: string;
  lastWeekTakenByNow: Gbp;
  counterOrders: number;
  forecastUpdatedAt: Time;
  salesByHour: HourSales[];
  focusHour: number;
  shelf: ShelfItem[];
  preOrders: { date: IsoDate; ordersCloseAt: Time; collectFrom: Time; orders: PreOrder[] };
};

/* Bake plan */

export type DayPoint = { date: IsoDate; sold?: number; forecast?: number; low?: number; high?: number };

export type BakePlanItem = {
  productId: string;
  bakedToday: number;
  counterForecast: number;
  preOrders: number;
  /** 14 days of sales up to yesterday, then 7 days of forecast from today with a likely range. */
  history: DayPoint[];
  reason: string[];
};

export type BakePlan = {
  forDate: IsoDate;
  bakeStartsAt: Time;
  forecastUpdatedAt: Time;
  items: BakePlanItem[];
};

/* Margot's customer chats */

export type ChatMessage = { from: "customer" | "margot" | "staff"; text: string };

export type CustomerChat = {
  id: string;
  startedAt: Time;
  question: string;
  status: "waiting" | "answered";
  messages: ChatMessage[];
  /** Where Margot's answer came from, or why she passed the chat to staff. */
  note: string;
  /** For chats passed to staff: Margot's reply with [brackets] for facts only staff can add. */
  draft?: string;
};

export type AskTopic = { topic: string; answered: number; passed: number };

export type MargotSource = { name: string; source: string };

export type MargotInbox = {
  weekTotal: number;
  chats: CustomerChat[];
  topics: AskTopic[];
  sources: MargotSource[];
};

/* Staff Ask Margot (demo: saved answers to the suggested questions) */

export type SavedAnswer = { question: string; answer: string };
