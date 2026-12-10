"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { SiteSettings } from "@/lib/types";
import { openChat } from "./ChatWidget";

type Item = { href: string; label: string };

const noop = () => () => {};

/** Hamburger button (below 901px) that slides a full-height drawer in from the right. */
export function MobileMenu({ links, settings }: { links: Item[]; settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  // The drawer is portalled to <body> so it sits above the sticky header and the chat button.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const path = usePathname();
  const drawer = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    burger.current?.focus({ preventScroll: true });
  }, []);

  // Lock page scroll, Esc to close, keep Tab focus inside the drawer.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !drawer.current) return;
      const f = [...drawer.current.querySelectorAll<HTMLElement>("a,button")];
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = matchMedia("(min-width: 901px)");
    const onWide = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [open, close]);

  const linkCls =
    "block w-full border-b border-on/25 py-3.5 text-left font-display text-[clamp(32px,8vw,44px)] leading-tight tracking-tight no-underline transition-[opacity,translate] duration-400";

  return (
    <>
      <button
        ref={burger}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="site-drawer"
        onClick={() => setOpen(true)}
        className="relative -mr-2.5 size-12 min-[901px]:hidden"
      >
        <span className="absolute inset-x-[11px] top-4 h-0.5 rounded bg-current" />
        <span className="absolute inset-x-[11px] top-[23px] h-0.5 rounded bg-current" />
        <span className="absolute top-[30px] right-[11px] left-[19px] h-0.5 rounded bg-current" />
      </button>

      {mounted &&
        createPortal(
          <>
            <div
              onClick={close}
              className={`fixed inset-0 z-50 min-[901px]:hidden bg-[rgb(40_18_12/0.5)] transition-[opacity,visibility] duration-300 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
            />
            <aside
              id="site-drawer"
              ref={drawer}
              aria-label="Site menu"
              inert={!open}
              className={`fixed top-0 right-0 z-[51] flex h-dvh w-[min(440px,88vw)] flex-col overflow-y-auto bg-terra-dark px-8 pt-3.5 pb-8 text-on transition-[translate,visibility,box-shadow] min-[901px]:hidden duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "visible translate-x-0 shadow-[-20px_0_48px_rgb(40_18_12/0.3)]" : "invisible translate-x-full"}`}
            >
              <div className="flex min-h-13 items-center justify-between font-display text-[22px]">
                <span>{settings.name}</span>
                <button ref={closeBtn} type="button" aria-label="Close menu" onClick={close} className="-mr-2.5 size-12 text-[34px] leading-none">
                  ×
                </button>
              </div>
              <nav aria-label="Mobile" className="mt-[clamp(24px,6vh,64px)] grid">
                {links.map((l, i) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={l.href === path ? "page" : undefined}
                    style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
                    className={`${linkCls} ${l.href === path ? "text-peach" : ""} ${open ? "translate-x-0 opacity-100" : "translate-x-7 opacity-0"}`}
                  >
                    {l.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openChat();
                  }}
                  style={{ transitionDelay: open ? `${120 + links.length * 60}ms` : "0ms" }}
                  className={`${linkCls} ${open ? "translate-x-0 opacity-100" : "translate-x-7 opacity-0"}`}
                >
                  Ask Margot
                </button>
              </nav>
              <div className="mt-auto grid gap-1 pt-10 text-[15px] opacity-90">
                <b className="mb-1 font-display text-lg font-normal">Visit us</b>
                <span>{settings.address}</span>
                <span>{settings.phone}</span>
                <span>
                  Mon–Fri {settings.weekdayHours.open}–{settings.weekdayHours.close} · Sat–Sun {settings.weekendHours.open}–
                  {settings.weekendHours.close}
                </span>
              </div>
            </aside>
          </>,
          document.body,
        )}
    </>
  );
}
