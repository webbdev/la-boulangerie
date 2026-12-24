"use client";

import { useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis } from "recharts";
import { hourLabel, moneyWhole } from "@/lib/dashboard/format";
import type { HourSales } from "@/lib/dashboard/types";
import { ACTUAL, ACTUAL_DARK, FORECAST, FORECAST_DARK } from "./colors";
import { Legend } from "./Legend";
import { SectionHeading } from "./SectionHeading";

/** Sales by hour section: takings per opening hour, terracotta for hours taken, blue for the forecast.
 *  Hovering a bar shows its amount in the heading; screen readers get the same numbers as a table. */
export function SalesByHourChart({ hours, focusHour }: { hours: HourSales[]; focusHour: number }) {
  const [focus, setFocus] = useState(focusHour);
  const current = hours.find((h) => h.hour === focus) ?? hours[0];
  const data = hours.map((h) => ({ ...h, label: hourLabel(h.hour) }));

  return (
    <section aria-labelledby="sales-heading">
      <SectionHeading id="sales-heading" title="Sales by hour">
        <span aria-live="polite">
          {hourLabel(current.hour)}:00 to {hourLabel(current.hour + 1)}:00, {moneyWhole(current.amount)}{" "}
          {current.kind === "forecast" ? "forecast" : "taken"}
        </span>
      </SectionHeading>
      <div className="h-[240px] sm:h-[260px]" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
            barCategoryGap="28%"
            accessibilityLayer={false}
            onMouseMove={(s) => {
              const i = Number(s.activeTooltipIndex);
              if (Number.isInteger(i) && data[i]) setFocus(data[i].hour);
            }}
          >
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: ACTUAL_DARK }} tick={{ fill: ACTUAL_DARK, fontSize: 13 }} />
            <Bar dataKey="amount" isAnimationActive={false} radius={[2, 2, 0, 0]}>
              {data.map((h) => (
                <Cell
                  key={h.hour}
                  fill={
                    h.kind === "forecast" ? (h.hour === focus ? FORECAST_DARK : FORECAST) : h.hour === focus ? ACTUAL_DARK : ACTUAL
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Legend
        items={[
          { label: "Taken", color: ACTUAL },
          { label: "Forecast", color: FORECAST },
        ]}
      />
      <table className="sr-only">
        <caption>Sales by hour</caption>
        <thead>
          <tr>
            <th scope="col">Hour</th>
            <th scope="col">Amount</th>
            <th scope="col">Taken or forecast</th>
          </tr>
        </thead>
        <tbody>
          {hours.map((h) => (
            <tr key={h.hour}>
              <th scope="row">{hourLabel(h.hour)}:00</th>
              <td>{moneyWhole(h.amount)}</td>
              <td>{h.kind === "forecast" ? "Forecast" : "Taken"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
