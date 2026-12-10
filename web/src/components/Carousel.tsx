"use client";

import { useRef } from "react";

type Props = {
  label: string;
  children: React.ReactNode[];
  /** "square": white square arrows inside (specials). "terra": terracotta arrows at the edges (gallery). */
  variant?: "square" | "terra";
  trackClassName?: string;
};

/** Native scroll-snap carousel with Previous/Next buttons and arrow-key support. Wraps around at the ends. */
export function Carousel({ label, children, variant = "square", trackClassName = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);

  const go = (dir: 1 | -1) => {
    const t = track.current;
    if (!t?.firstElementChild) return;
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    const step = t.firstElementChild.getBoundingClientRect().width + gap;
    const max = t.scrollWidth - t.clientWidth;
    let x = t.scrollLeft + dir * step;
    if (x > max + 4) x = 0;
    if (x < -4) x = max;
    t.scrollTo({ left: x, behavior: "smooth" });
  };

  const arrow =
    variant === "terra"
      ? "size-14 bg-terra text-on text-[22px]"
      : "size-12 bg-on text-terra";

  return (
    <div className="relative w-full">
      <div
        ref={track}
        tabIndex={0}
        aria-label={label}
        role="region"
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          go(e.key === "ArrowRight" ? 1 : -1);
        }}
        className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto ${trackClassName}`}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label="Previous picture"
        onClick={() => go(-1)}
        className={`absolute top-1/2 -translate-y-1/2 grid place-items-center ${arrow} ${variant === "terra" ? "left-0" : "left-4"}`}
      >
        ←
      </button>
      <button
        type="button"
        aria-label="Next picture"
        onClick={() => go(1)}
        className={`absolute top-1/2 -translate-y-1/2 grid place-items-center ${arrow} ${variant === "terra" ? "right-0" : "right-4"}`}
      >
        →
      </button>
    </div>
  );
}
