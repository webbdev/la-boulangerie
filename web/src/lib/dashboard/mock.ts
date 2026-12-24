// Sample data for the staff dashboard (portfolio project: none of it is real trading data).
// Totals are derived, not typed in, so the screens always agree with each other:
// takings add up hour by hour, the bake plan's pre-orders match Friday's orders, and so on.
// Replace with API calls in data.ts; the pages only depend on the types.

import type {
  BakePlan,
  BakePlanItem,
  DayPoint,
  MargotInbox,
  Overview,
  PreOrder,
  Product,
  SavedAnswer,
  ShelfItem,
} from "./types";

// Menu prices as on the live site (Sanity is the source of truth once the API is connected).
export const PRODUCTS: Product[] = [
  { id: "butter-croissant", name: "Butter croissant", price: 3.2 },
  { id: "pain-au-chocolat", name: "Pain au chocolat", price: 3.5 },
  { id: "classic-sourdough", name: "Classic sourdough loaf", price: 5.5 },
  { id: "whole-wheat-sourdough", name: "Whole wheat sourdough", price: 5.7 },
  { id: "olive-rosemary-sourdough", name: "Olive and rosemary sourdough", price: 6.2 },
  { id: "classic-baguette", name: "Classic baguette", price: 2.8 },
  { id: "cheddar-pretzel", name: "Cheddar stuffed pretzel", price: 3.9 },
  { id: "berry-tart", name: "Berry tart", price: 4.8 },
  { id: "vegan-brownie", name: "Vegan brownie", price: 3.4 },
];

const TODAY = "2027-01-21"; // a Thursday
const TOMORROW = "2027-01-22";

/* Overview */

const PRE_ORDERS: PreOrder[] = [
  { id: "po-1", collectAt: "07:00", customer: "Amara O.", lines: [{ productId: "classic-sourdough", quantity: 2 }], via: "phone", confirmed: true },
  { id: "po-2", collectAt: "07:30", customer: "Daniel R.", lines: [{ productId: "butter-croissant", quantity: 6 }], via: "email", confirmed: true },
  {
    id: "po-3",
    collectAt: "08:00",
    customer: "Priya S.",
    lines: [
      { productId: "olive-rosemary-sourdough", quantity: 1 },
      { productId: "classic-baguette", quantity: 2 },
    ],
    via: "email",
    confirmed: false,
  },
  { id: "po-4", collectAt: "09:00", customer: "Tom W.", lines: [{ productId: "vegan-brownie", quantity: 12 }], via: "phone", confirmed: false },
  { id: "po-5", collectAt: "10:30", customer: "Elise M.", lines: [{ productId: "berry-tart", quantity: 4 }], via: "phone", confirmed: true },
  { id: "po-6", collectAt: "11:00", customer: "Hugo B.", lines: [{ productId: "whole-wheat-sourdough", quantity: 3 }], via: "email", confirmed: false },
];

const SHELF: ShelfItem[] = [
  { productId: "butter-croissant", baked: 90, left: 8, outlook: { kind: "sells-out", at: "15:00" } },
  { productId: "classic-sourdough", baked: 48, left: 11, outlook: { kind: "sells-out", at: "16:00" } },
  { productId: "pain-au-chocolat", baked: 60, left: 19, outlook: { kind: "sells-out", at: "17:00" } },
  { productId: "classic-baguette", baked: 60, left: 30, outlook: { kind: "lasts" } },
  { productId: "berry-tart", baked: 24, left: 12, outlook: { kind: "lasts" } },
  { productId: "cheddar-pretzel", baked: 30, left: 18, outlook: { kind: "left-over", count: 9 } },
];

export const OVERVIEW: Overview = {
  today: TODAY,
  now: "14:00",
  hours: { open: "07:00", close: "19:00" },
  summary: "Butter croissants should be gone by 15:00 and pretzels are slow. Three pre-orders still need confirming.",
  lastWeekTakenByNow: 1326,
  counterOrders: 184,
  forecastUpdatedAt: "14:00",
  salesByHour: [
    { hour: 7, amount: 142, kind: "taken" },
    { hour: 8, amount: 262, kind: "taken" },
    { hour: 9, amount: 236, kind: "taken" },
    { hour: 10, amount: 176, kind: "taken" },
    { hour: 11, amount: 150, kind: "taken" },
    { hour: 12, amount: 243, kind: "taken" },
    { hour: 13, amount: 195, kind: "taken" },
    { hour: 14, amount: 131, kind: "forecast" },
    { hour: 15, amount: 162, kind: "forecast" },
    { hour: 16, amount: 170, kind: "forecast" },
    { hour: 17, amount: 128, kind: "forecast" },
    { hour: 18, amount: 81, kind: "forecast" },
  ],
  focusHour: 15,
  shelf: SHELF,
  preOrders: { date: TOMORROW, ordersCloseAt: "20:00", collectFrom: "07:00", orders: PRE_ORDERS },
};

/* Bake plan */

// Relative demand by weekday, Monday first. Saturdays are the busiest day.
const WEEKDAY = [0.8, 0.84, 0.86, 0.93, 1, 1.3, 1.18];
// Fixed "noise" so the sample history looks real but never changes between builds.
const NOISE = [0.03, -0.04, 0.02, 0.05, -0.02, 0.01, -0.05, 0.04, -0.01, 0.02, -0.03, 0.05, -0.02, 0];

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const weekdayFactor = (iso: string) => WEEKDAY[(new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7];

/** 14 days of sales up to today, then a 7-day forecast from tomorrow with a widening likely range. */
function history(fridayForecast: number, bakedToday: number): DayPoint[] {
  const points: DayPoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const date = addDays(TODAY, -i);
    const sold = Math.round(fridayForecast * weekdayFactor(date) * (1 + NOISE[13 - i]));
    points.push({ date, sold: i === 0 ? Math.min(sold, bakedToday) : sold });
  }
  // Start the forecast line at today's sales so the two lines join.
  points[points.length - 1].forecast = points[points.length - 1].sold;
  for (let k = 0; k < 7; k++) {
    const date = addDays(TOMORROW, k);
    const forecast = k === 0 ? fridayForecast : Math.round(fridayForecast * weekdayFactor(date));
    const spread = Math.round(forecast * (0.095 + 0.012 * k));
    points.push({ date, forecast, low: forecast - spread, high: forecast + spread });
  }
  return points;
}

const WORDS = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

function reason(productId: string, bakedToday: number, forecast: number, preOrders: number, offBy: number): string[] {
  const shelf = SHELF.find((s) => s.productId === productId);
  let today = `Fridays usually sell about ${forecast}.`;
  if (shelf?.outlook.kind === "sells-out")
    today = `Today's ${bakedToday} will run out around ${shelf.outlook.at}, and Fridays sell more than Thursdays.`;
  if (shelf?.outlook.kind === "lasts") today = `Today's ${bakedToday} should last until close, and Fridays sell about ${forecast}.`;
  if (shelf?.outlook.kind === "left-over")
    today = `About ${shelf.outlook.count} of today's ${bakedToday} will be left over, so the forecast is lower.`;
  const ordered = preOrders === 0 ? "None are pre-ordered yet." : `${WORDS[preOrders] ?? preOrders} ${preOrders === 1 ? "is" : "are"} already pre-ordered.`;
  return [`${today} ${ordered}`, `Over the last 14 days the forecast was off by ${offBy}% on average.`];
}

/** Pre-orders for tomorrow per product, from the pre-order list. */
function preOrderCount(productId: string): number {
  return PRE_ORDERS.flatMap((o) => o.lines)
    .filter((l) => l.productId === productId)
    .reduce((n, l) => n + l.quantity, 0);
}

function planItem(productId: string, bakedToday: number, counterForecast: number, offBy: number): BakePlanItem {
  const preOrders = preOrderCount(productId);
  return {
    productId,
    bakedToday,
    counterForecast,
    preOrders,
    history: history(counterForecast, bakedToday),
    reason: reason(productId, bakedToday, counterForecast, preOrders, offBy),
  };
}

export const BAKE_PLAN: BakePlan = {
  forDate: TOMORROW,
  bakeStartsAt: "04:00",
  forecastUpdatedAt: "14:00",
  items: [
    planItem("butter-croissant", 90, 104, 5),
    planItem("pain-au-chocolat", 60, 60, 7),
    planItem("classic-sourdough", 48, 52, 6),
    planItem("whole-wheat-sourdough", 24, 24, 9),
    planItem("olive-rosemary-sourdough", 18, 18, 11),
    planItem("classic-baguette", 60, 54, 6),
    planItem("cheddar-pretzel", 30, 22, 12),
    planItem("berry-tart", 24, 24, 8),
    planItem("vegan-brownie", 20, 21, 10),
  ],
};

/* Margot's customer chats */

export const INBOX: MargotInbox = {
  weekTotal: 64,
  chats: [
    {
      id: "c-5",
      startedAt: "13:52",
      question: "Is there sesame in the olive sourdough?",
      status: "waiting",
      messages: [
        { from: "customer", text: "Is there sesame in the olive and rosemary sourdough? My son is allergic." },
        {
          from: "margot",
          text: "I don't want to guess about an allergy, so I've asked the team to check for you. Please wait for their answer before buying.",
        },
      ],
      note: "Passed to you because it is an allergen question.",
      draft:
        "Hi, thanks for waiting. I've checked with our baker: [sesame in the recipe, yes or no] and [risk of traces from the kitchen]. Please ask at the counter if you'd like to see the allergen sheet.",
    },
    {
      id: "c-4",
      startedAt: "13:20",
      question: "How much is a birthday cake for 20?",
      status: "waiting",
      messages: [
        { from: "customer", text: "How much is a birthday cake for 20 people? It's for Saturday." },
        { from: "margot", text: "Whole cakes aren't on our menu yet, so I've asked the team for a price. They'll reply here." },
      ],
      note: "Passed to you because there is no price for a whole cake on the menu.",
      draft:
        "Hi, thanks for waiting. A cake for 20 would be [size and flavour] at [price]. To order for Saturday, please call 020 7946 0321 or email hello@laboulangerie.example by 20:00 on Friday.",
    },
    {
      id: "c-3",
      startedAt: "12:41",
      question: "What's vegan today?",
      status: "answered",
      messages: [
        { from: "customer", text: "What's vegan today?" },
        {
          from: "margot",
          text: "Our vegan bakes are the classic, whole wheat and olive and rosemary sourdoughs, the classic baguette and the vegan brownie (£3.40). Please check with staff if you have allergies.",
        },
      ],
      note: "Answered from the menu in Sanity.",
    },
    {
      id: "c-2",
      startedAt: "11:15",
      question: "Are you open on Sunday?",
      status: "answered",
      messages: [
        { from: "customer", text: "Are you open on Sunday?" },
        { from: "margot", text: "Yes, we're open on Sunday from 08:00 to 18:00." },
      ],
      note: "Answered from the opening hours in Sanity.",
    },
    {
      id: "c-1",
      startedAt: "09:34",
      question: "What goes well with a flat white?",
      status: "answered",
      messages: [
        { from: "customer", text: "What goes well with a flat white?" },
        { from: "margot", text: "A butter croissant (£3.20) or a pain au chocolat (£3.50) both go nicely with a flat white (£3.60)." },
      ],
      note: "Answered from the menu in Sanity.",
    },
  ],
  topics: [
    { topic: "Vegan and allergens", answered: 15, passed: 4 },
    { topic: "Opening hours", answered: 15, passed: 0 },
    { topic: "Pre-orders", answered: 11, passed: 2 },
    { topic: "Menu and prices", answered: 11, passed: 0 },
    { topic: "Something else", answered: 6, passed: 0 },
  ],
  sources: [
    { name: "Menu and prices", source: "Sanity, synced 13:40" },
    { name: "Opening hours and pre-order rules", source: "Sanity, synced 13:40" },
    { name: "What's on the shelf", source: "Till, live" },
    { name: "Allergen questions", source: "Always passed to you" },
  ],
};

/* Staff Ask Margot: the demo shows saved answers instead of calling the AI. */

export const STAFF_CHAT_START: { from: "margot" | "staff"; text: string }[] = [
  { from: "margot", text: "Bonjour! 8 butter croissants left. They sell about 12 an hour, so the tray should be empty before 15:00." },
  { from: "staff", text: "Is there anything I should bake again?" },
  { from: "margot", text: "Not this late. Pains au chocolat are the closest swap and there are 19 on the shelf, so move those to the front." },
];

export const SAVED_ANSWERS: SavedAnswer[] = [
  {
    question: "How is today going?",
    answer: "£1,404 taken by 14:00, £78 more than last Thursday, and about £2,076 expected by close. Butter croissants should sell out around 15:00. Three pre-orders for Friday still need confirming.",
  },
  {
    question: "What do I do about the pretzels?",
    answer: "18 cheddar pretzels are left and about 9 will be left over. Put them by the coffee counter this afternoon. Friday's bake plan already suggests 22 instead of 30.",
  },
  {
    question: "Which pre-orders are the biggest?",
    answer: "Tom W. at £40.80 for 12 vegan brownies, collecting at 09:00, then Daniel R. and Elise M. at £19.20 each. Tom's order still needs confirming.",
  },
];
