import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { Logo } from "./Logo";
import { Year } from "./Year";

const icons: Record<string, React.ReactNode> = {
  Instagram: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  ),
  Facebook: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v6h4v-6h3l1-4h-4V9c0-.6.4-1 1-1z" />
    </svg>
  ),
  YouTube: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 8.2c-.2-1.6-1-2.6-2.6-2.8C17 5 12 5 12 5s-5 0-7.4.4C3 5.6 2.2 6.6 2 8.2 1.8 10 1.8 12 1.8 12s0 2 .2 3.8c.2 1.6 1 2.6 2.6 2.8C7 19 12 19 12 19s5 0 7.4-.4c1.6-.2 2.4-1.2 2.6-2.8.2-1.8.2-3.8.2-3.8s0-2-.2-3.8zM10 15V9l5 3z" />
    </svg>
  ),
};

export function Footer({ settings }: { settings: SiteSettings }) {
  const cell = "grid content-start gap-2.5 px-[clamp(16px,2vw,32px)] py-7";
  return (
    <footer className="band pt-0">
      <div className="wrap">
        <div className="mb-[clamp(40px,6vw,96px)] flex items-center gap-5 font-display text-[clamp(32px,3.6vw,52px)] tracking-tight">
          <Logo size={64} />
          {settings.name}
        </div>
        <div className="grid border-t border-terra-dark md:grid-cols-3">
          <div className={cell}>
            <span>{settings.phone}</span>
            <span>{settings.email}</span>
            <span className="mt-4">{settings.address}</span>
          </div>
          <div className={`${cell} border-terra-dark max-md:border-t md:border-l`}>
            {["Privacy Policy", "Accessibility Statement", "Terms & Conditions", "Refund Policy"].map((t) => (
              <Link key={t} href="/#contact" className="no-underline hover:underline">
                {t}
              </Link>
            ))}
            <Link href="/credits" className="no-underline hover:underline">
              Photo credits
            </Link>
          </div>
          <div className={`${cell} bg-terra-dark text-on`}>
            <div className="mb-14 flex gap-3.5">
              {settings.social.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  aria-label={s.label}
                  target="_blank"
                  rel="noreferrer"
                  className="grid size-10 place-items-center rounded-full bg-on text-terra-dark"
                >
                  {icons[s.label] ?? s.label[0]}
                </a>
              ))}
            </div>
            <span>
              © <Year /> {settings.name}.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
