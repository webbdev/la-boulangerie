"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/bake-plan", label: "Bake plan" },
  { href: "/dashboard/margot", label: "Margot" },
  { href: "/", label: "View site" },
];

/** Dashboard sections; underlines the current one. Scrolls sideways on narrow phones. */
export function DashboardNav() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="no-scrollbar -mx-1 flex gap-6 overflow-x-auto px-1 sm:gap-9">
      {LINKS.map((l) => {
        const current = l.href === path;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={current ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center border-b-2 font-display text-[17px] tracking-wide no-underline hover:border-on/60 sm:text-[19px] ${
              current ? "border-on" : "border-transparent"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
