import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";

export const NAV = [
  { href: "/menu", label: "Menu" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact Us" },
];

export function Header({ settings }: { settings: SiteSettings }) {
  return (
    <header className="sticky top-0 z-30 bg-terra text-on">
      <div className="wrap flex items-center gap-12 px-[max(5vw,16px)] py-3.5">
        <Link href="/" className="mr-auto flex items-center gap-3 font-display text-[22px] no-underline">
          <Logo />
          {settings.name}
        </Link>
        <nav aria-label="Main" className="hidden gap-10 min-[901px]:flex">
          <NavLinks links={NAV} />
        </nav>
        <MobileMenu links={NAV} settings={settings} />
      </div>
    </header>
  );
}
