"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string };

/** Desktop header links; underlines the current page. */
export function NavLinks({ links }: { links: Item[] }) {
  const path = usePathname();
  return links.map((l) => {
    const current = l.href === path;
    return (
      <Link
        key={l.href}
        href={l.href}
        aria-current={current ? "page" : undefined}
        className={`border-b py-2 text-[19px] tracking-wide no-underline hover:border-current ${current ? "border-current" : "border-transparent"}`}
      >
        {l.label}
      </Link>
    );
  });
}
