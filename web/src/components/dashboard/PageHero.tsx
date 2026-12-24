import type { ReactNode } from "react";

/** Terracotta band at the top of each dashboard page: heading, a short summary, optional extras below. */
export function PageHero({ title, summary, aside, children }: { title: string; summary?: ReactNode; aside?: ReactNode; children?: ReactNode }) {
  return (
    <section className="bg-terra px-[max(5vw,16px)] pt-10 pb-10 text-on sm:pt-12">
      <div className="wrap">
        {aside ? (
          <>
            <h1 className="text-[clamp(42px,6vw,72px)]">{title}</h1>
            <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
              {summary && <div className="max-w-[34em] text-[17px] leading-normal lg:text-[19px]">{summary}</div>}
              {aside}
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <h1 className="text-[clamp(42px,6vw,72px)]">{title}</h1>
            {summary && <div className="max-w-[34em] text-[17px] leading-normal lg:text-[19px]">{summary}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
