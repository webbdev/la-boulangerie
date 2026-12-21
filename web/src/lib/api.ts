/** Base URL of the FastAPI service (see /api). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export type ChatMessage = { role: "user" | "assistant"; content: string };
