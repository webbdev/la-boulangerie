"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Scrolls to in-page sections (/#about, /#contact) without leaving the #hash in the address bar. */
export function AnchorScroll() {
  const path = usePathname();

  // Same-page links: scroll ourselves and stop Next's Link from adding the hash.
  // Capture phase runs before Link's handler, which skips clicks that are already defaultPrevented.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href*='#']");
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank") return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      // Next frame, so a mobile drawer that closes on this click has released its scroll lock.
      requestAnimationFrame(() => el.scrollIntoView());
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Arriving from another page (/menu -> /#contact): scroll to the section, then drop the hash.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    // A tick later: on a fresh page load Next writes the URL (hash included) during startup.
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView();
      history.replaceState(null, "", location.pathname + location.search);
    }, 50);
    return () => clearTimeout(timer);
  }, [path]);

  return null;
}
