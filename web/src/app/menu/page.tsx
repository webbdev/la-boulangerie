import type { Metadata } from "next";
import Link from "next/link";
import { AskMargotButton } from "@/components/AskMargotButton";
import { getContent, gbp } from "@/lib/content";
import type { DietTag } from "@/lib/types";

export const metadata: Metadata = {
  title: "Menu",
  description: "Bread, pastries, cakes, brunch and coffee, baked and brewed on site every day.",
};

const TAG_LABEL: Record<DietTag, string> = { vegan: "Vegan", vegetarian: "Vegetarian", "gluten-free": "Gluten-free" };

const Leaf = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15zM5 19l8-8" />
  </svg>
);

export default async function MenuPage() {
  const { menu } = await getContent();

  return (
    <>
      <section className="band bg-terra pb-[clamp(24px,3vw,40px)] text-on">
        <div className="wrap">
          <h1 className="text-[clamp(52px,8vw,120px)] leading-none">Menu</h1>
          <p className="mt-5 mb-8 max-w-[36em] text-[clamp(18px,1.6vw,22px)]">
            Baked on site from 4am, coffee roasted a few streets away. Ask our assistant about allergens or what&apos;s still on the shelves.
          </p>
          <nav aria-label="Menu sections" className="flex flex-wrap gap-2.5">
            {menu.map((c) => (
              <a
                key={c.slug}
                href={`#${c.slug}`}
                className="inline-flex min-h-11 items-center rounded-full border border-on/60 px-5 no-underline hover:bg-on hover:text-terra"
              >
                {c.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section id="menu" className="band bg-terra pt-[clamp(24px,3vw,40px)] text-on">
        <div className="wrap">
          <div className="grid gap-x-[clamp(32px,6vw,96px)] gap-y-14 border-t border-on/40 pt-[clamp(32px,4vw,56px)] md:grid-cols-2">
            {menu.map((c) => (
              <div key={c.slug} id={c.slug} className="scroll-mt-24">
                <h2 className="border-b border-on/40 pb-7 text-[clamp(24px,2.4vw,30px)]">{c.title}</h2>
                {c.items.map((i, n) => (
                  <div key={i._key ?? n} className="border-b border-on/40 py-6">
                    <div className="flex justify-between gap-4 font-display text-xl">
                      <span>{i.name}</span>
                      {i.price != null && <span className="font-sans whitespace-nowrap">{gbp(i.price)}</span>}
                    </div>
                    {i.description && <p className="mt-2 mb-0 opacity-90">{i.description}</p>}
                    {!!i.sizes?.length && (
                      <div className="mt-2.5 grid grid-cols-[1fr_auto]">
                        {i.sizes.map((s) => (
                          <div key={s._key ?? s.label} className="contents">
                            <span>{s.label}</span>
                            <span className="whitespace-nowrap">{gbp(s.price)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!!i.tags?.length && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {i.tags.map((t) => (
                          <span key={t} className="inline-flex items-center gap-1.5 rounded-full border border-on/50 px-3.5 py-0.5 text-[15px]">
                            <Leaf />
                            {TAG_LABEL[t] ?? t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-8 text-[13px] opacity-75">Please ask staff about allergens before ordering.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-[clamp(34px,4.4vw,60px)]">Want something kept aside?</h2>
            <p className="mt-3 mb-0 text-[19px]">Pre-order loaves and whole cakes by phone or email before 20:00 for pickup the next morning.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/#contact" className="pill pill-solid">
              Pre-order
            </Link>
            <AskMargotButton className="pill pill-line" />
          </div>
        </div>
      </section>
    </>
  );
}
