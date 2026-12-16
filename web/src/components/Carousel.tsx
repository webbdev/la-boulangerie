"use client";

import { useRef } from "react";

type Props = {
  label: string;
  children: React.ReactNode[];
  /** "square": white square arrows inside (specials). "terra": terracotta arrows at the edges (gallery). */
  variant?: "square" | "terra";
  trackClassName?: string;
};

/** Native scroll-snap carousel with Previous/Next buttons and arrow-key support. Steps one slide at a time and wraps around at the ends. */
export function Carousel({ label, children, variant = "square", trackClassName = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);

  const go = (dir: 1 | -1) => {
    const t = track.current;
    const slides = t ? (Array.from(t.children) as HTMLElement[]) : [];
    if (!t || !slides.length) return;
    // Work in slides, not pixel steps: find the slide nearest the middle, then move to its neighbour.
    // Pixel steps drift from the snap points (side padding, centred slides), which skipped the last slide.
    const box = t.getBoundingClientRect();
    const middle = box.left + t.clientWidth / 2;
    const centreOf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    };
    let current = 0;
    slides.forEach((el, i) => {
      if (Math.abs(centreOf(el) - middle) < Math.abs(centreOf(slides[current]) - middle)) current = i;
    });
    const next = (current + dir + slides.length) % slides.length; // wraps around at both ends
    const max = t.scrollWidth - t.clientWidth;
    const left = t.scrollLeft + centreOf(slides[next]) - middle;
    t.scrollTo({ left: Math.min(Math.max(left, 0), max), behavior: "smooth" });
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
