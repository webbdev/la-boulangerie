"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Scrolls to in-page sections (/#about, /#contact) without leaving the #hash in the address bar,
 *  and back to the top when a link points at the page already open (the header logo). */
export function AnchorScroll() {
  const path = usePathname();

  // Same-page links: scroll ourselves and stop Next's Link from adding the hash.
  // Capture phase runs before Link's handler, which skips clicks that are already defaultPrevented.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank") return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      // A link to this same page (the logo on the home page) scrolls smoothly back to the top.
      const el = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : document.documentElement;
      if (!el || (!url.hash && url.search !== location.search)) return;
      e.preventDefault();
      // Next frame, so a mobile drawer that closes on this click has released its scroll lock.
      // No behavior option: the CSS scroll-behavior (smooth, or instant for reduced motion) applies.
      requestAnimationFrame(() => (url.hash ? el.scrollIntoView() : window.scrollTo({ top: 0 })));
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
