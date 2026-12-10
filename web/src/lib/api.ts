/** Base URL of the FastAPI service (see /api). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type OrderInput = {
  name: string;
  phone: string;
  item: string;
  pickup_date: string; // YYYY-MM-DD
  notes?: string;
};

export type OrderResult = { id: number; status: string; pickup_date: string };
