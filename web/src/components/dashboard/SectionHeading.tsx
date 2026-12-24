import type { ReactNode } from "react";

/** Section title with an optional note or link on the right. */
export function SectionHeading({ id, title, children }: { id?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h2 id={id} className="text-[clamp(30px,3.4vw,36px)]">
        {title}
      </h2>
      {children && <div className="text-[15px]">{children}</div>}
    </div>
  );
}
