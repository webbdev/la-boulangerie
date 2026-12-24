/** The four key numbers in the Overview hero. */
export function Stats({ items }: { items: { label: string; value: string; note: string }[] }) {
  return (
    <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-x-10">
      {items.map((s) => (
        <div key={s.label} className="border-t border-[#d3a596] pt-5">
          <dt className="text-[15px] sm:text-[17px]">{s.label}</dt>
          <dd className="mt-1 font-display text-[clamp(36px,4vw,48px)] leading-tight">{s.value}</dd>
          <dd className="mt-1 text-[14px]">{s.note}</dd>
        </div>
      ))}
    </dl>
  );
}
