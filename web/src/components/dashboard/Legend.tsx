/** Colour key under a chart. "line" and "dashed" are for line charts, "area" for a shaded range. */
export function Legend({ items }: { items: { label: string; color: string; shape?: "square" | "line" | "dashed" | "area" }[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2">
          {i.shape === "line" || i.shape === "dashed" ? (
            <span aria-hidden="true" className="w-5 border-t-2" style={{ borderColor: i.color, borderStyle: i.shape === "dashed" ? "dashed" : "solid" }} />
          ) : (
            <span aria-hidden="true" className="size-3.5" style={{ background: i.color, opacity: i.shape === "area" ? 0.25 : 1 }} />
          )}
          {i.label}
        </li>
      ))}
    </ul>
  );
}
