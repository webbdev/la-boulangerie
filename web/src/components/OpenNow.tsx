"use client";

import { useSyncExternalStore } from "react";
import type { Hours } from "@/lib/types";

const mins = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

// Re-check once a minute; the server snapshot is null so nothing time-based is prerendered.
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};
const minuteNow = () => Math.floor(Date.now() / 60_000);

/** "Open now · 07:00 – 19:00", computed in the visitor's browser. */
export function OpenNow({
  weekday,
  weekend,
  variant = "short",
}: {
  weekday: Hours;
  weekend: Hours;
  variant?: "short" | "long";
}) {
  const minute = useSyncExternalStore(subscribe, minuteNow, () => null);
  if (minute === null) return <span>&nbsp;</span>;

  const now = new Date(minute * 60_000);
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const today = isWeekend ? weekend : weekday;
  const cur = now.getHours() * 60 + now.getMinutes();
  const open = cur >= mins(today.open) && cur < mins(today.close);

  if (variant === "long")
    return (
      <span>
        <b className="font-normal underline underline-offset-4">{open ? "Open now" : "Closed now"}</b>, today {today.open}–
        {today.close}
      </span>
    );
  return (
    <span>
      {open ? "Open now" : "Today"} · {today.open} – {today.close}
    </span>
  );
}
