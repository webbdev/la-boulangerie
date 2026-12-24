"use client";

import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { shortDate, weekdayInitial } from "@/lib/dashboard/format";
import type { DayPoint } from "@/lib/dashboard/types";
import { ACTUAL, ACTUAL_DARK, FORECAST, RULE } from "./colors";
import { Legend } from "./Legend";

/** Round up to a tidy axis maximum: 160 rather than 143. */
function niceMax(n: number): number {
  const step = n > 200 ? 50 : n > 60 ? 20 : 10;
  return Math.ceil((n * 1.1) / step) * step;
}

/** One product: 14 days of sales (terracotta), 7 days of forecast (dashed blue) and its likely range (pale blue). */
export function ForecastChart({ name, points }: { name: string; points: DayPoint[] }) {
  const data = points.map((p) => ({ ...p, day: weekdayInitial(p.date), range: p.low != null && p.high != null ? [p.low, p.high] : undefined }));
  const top = niceMax(Math.max(...points.map((p) => Math.max(p.sold ?? 0, p.high ?? 0, p.forecast ?? 0))));
  const next = points.find((p) => p.sold == null && p.forecast != null);

  return (
    <figure>
      <div className="h-[260px]" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={RULE} />
            <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: ACTUAL_DARK }} tick={{ fill: ACTUAL_DARK, fontSize: 13 }} interval={0} />
            <YAxis
              domain={[0, top]}
              ticks={[0, top / 2, top]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: ACTUAL_DARK, fontSize: 13 }}
              width={40}
            />
            <Area dataKey="range" stroke="none" fill={FORECAST} fillOpacity={0.2} isAnimationActive={false} connectNulls={false} />
            <Line dataKey="sold" stroke={ACTUAL} strokeWidth={2} dot={false} isAnimationActive={false} connectNulls={false} />
            <Line dataKey="forecast" stroke={FORECAST} strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            {next && <ReferenceDot x={weekdayInitial(next.date)} y={next.forecast} r={6} fill={FORECAST} stroke="#fafaf9" strokeWidth={2} ifOverflow="visible" />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <Legend
        items={[
          { label: "Sold", color: ACTUAL, shape: "line" },
          { label: "Forecast", color: FORECAST, shape: "dashed" },
          { label: "Likely range", color: FORECAST, shape: "area" },
        ]}
      />
      <table className="sr-only">
        <caption>{name}: daily sales and forecast</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Sold</th>
            <th scope="col">Forecast</th>
            <th scope="col">Likely range</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <th scope="row">{shortDate(p.date)}</th>
              <td>{p.sold ?? ""}</td>
              <td>{p.sold == null ? p.forecast : ""}</td>
              <td>{p.low != null ? `${p.low} to ${p.high}` : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
