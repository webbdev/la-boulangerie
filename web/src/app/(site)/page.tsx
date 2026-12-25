import Link from "next/link";
import { photos } from "@/assets/photos";
import { Carousel } from "@/components/Carousel";
import { OpenNow } from "@/components/OpenNow";
import { Picture } from "@/components/Picture";
import { DoughTexture } from "@/components/illustrations";
import { getContent } from "@/lib/content";

export default async function Home() {
  const { settings, home, reviews } = await getContent();
  const specials = home.specialsImages?.length ? home.specialsImages : null;
  const gallery = home.galleryImages?.length ? home.galleryImages : null;

  return (
    <>
      {/* Hero */}
      <section id="top" className="band bg-terra pb-[max(5vw,16px)] text-on max-sm:pt-9">
        <div className="wrap">
          <h1 className="max-w-[9.5em] text-[clamp(36px,7vw,100px)] leading-[1.1] min-[901px]:leading-[1.05]">{home.heroTitle}</h1>
          <div className="mt-7 mb-[clamp(40px,6vw,80px)] flex flex-wrap items-end justify-between gap-6">
            <p className="m-0 max-w-[34em] text-[clamp(18px,1.6vw,22px)]">
              {home.heroText}
              <span className="mt-2 block text-[15px] opacity-85">
                <OpenNow weekday={settings.weekdayHours} weekend={settings.weekendHours} />
              </span>
            </p>
            <Link href="/menu" className="pill">
              See Menu
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-clip bg-[#efe6da] sm:aspect-[16/7]">
            <div className="scroll-zoom absolute inset-0">
              <Picture image={home.heroImage} alt="Inside the bakery" priority fallback={photos.hero} />
            </div>
          </div>
        </div>
      </section>

      {/* Specials */}
      <section aria-label="Specials" className="grid min-h-[640px] md:grid-cols-2">
        <div className="grid place-items-center px-[max(5vw,16px)] py-[clamp(40px,6vw,96px)]">
          <div className="w-full max-w-[520px]">
            <Carousel label="Specials pictures" trackClassName="aspect-[1/1.1]">
              {(specials ?? photos.specials.map(() => null)).map((img, i) => (
                <div key={i} className="relative min-w-0 flex-[0_0_100%] snap-start">
                  <Picture
                    image={img ?? undefined}
                    alt="Bakery special"
                    width={900}
                    sizes="(min-width: 768px) 520px, 100vw"
                    fallback={photos.specials[i % photos.specials.length]}
                  />
                </div>
              ))}
            </Carousel>
          </div>
        </div>
        <div className="relative grid place-items-center overflow-hidden bg-[#efe6d6] px-[max(5vw,16px)] py-[clamp(40px,6vw,96px)]">
          <DoughTexture className="absolute inset-0 size-full" />
          <div className="relative grid aspect-[1/1.1] w-full max-w-[520px] place-content-center gap-7 bg-terra-dark p-10 text-center text-on">
            <h2 className="text-[clamp(36px,4vw,56px)]">{home.specialsTitle}</h2>
            <p className="m-0 mx-auto max-w-[14.7em] text-[19px]">{home.specialsText}</p>
            <div>
              <Link href="/menu" className="pill">
                See Menu
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="band">
        <div className="wrap">
          <h2 className="h-section mb-[clamp(40px,6vw,96px)]">{home.aboutTitle}</h2>
          <div className="grid items-center gap-[clamp(32px,7vw,140px)] md:grid-cols-[0.8fr_1fr]">
            <div className="relative aspect-[4/3] overflow-clip md:aspect-[4/5]">
              <div className="scroll-slide absolute inset-0">
                <Picture image={home.aboutImage} alt="Our bakery" width={900} sizes="(min-width: 768px) 45vw, 100vw" fallback={photos.about} />
              </div>
            </div>
            <div>
              <h3 className="mb-7 text-[clamp(20px,1.8vw,24px)]">{home.aboutSubtitle}</h3>
              <p className="m-0 font-display text-[clamp(19px,1.8vw,25px)] leading-normal">{home.aboutText}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Special offers */}
      <section aria-label="Special offers" className="band">
        <div className="wrap grid items-center md:grid-cols-12">
          <div className="relative aspect-[3/2] overflow-clip md:col-[4/13] md:row-1">
            <div className="scroll-zoom absolute inset-0">
              <Picture image={home.offerImage} alt="Seasonal bakes" width={1400} sizes="(min-width: 768px) 75vw, 100vw" fallback={photos.offer} />
            </div>
          </div>
          <div className="relative bg-terra-dark p-[clamp(32px,5vw,72px)] text-on md:col-[1/7] md:row-1">
            <h2 className="mb-[clamp(40px,6vw,96px)] text-[clamp(40px,5vw,76px)]">{home.offerTitle}</h2>
            <h3 className="mb-4 text-[clamp(22px,2.2vw,30px)]">{home.offerSubtitle}</h3>
            <p className="mt-0 mb-8">{home.offerText}</p>
            <Link href="/menu" className="pill">
              See Menu
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section aria-label="Gallery" className="band">
        <h2 className="h-section mb-[clamp(32px,5vw,72px)] text-center">Gallery</h2>
        <div className="mx-auto max-w-site">
          <Carousel label="Gallery pictures" variant="terra" trackClassName="gap-6 px-[6%]">
            {(gallery ?? photos.gallery.map(() => null)).map((img, i) => (
              <div key={i} className="relative aspect-video min-w-0 flex-[0_0_88%] snap-center overflow-hidden">
                <Picture
                  image={img ?? undefined}
                  alt="From our kitchen"
                  width={1600}
                  sizes="88vw"
                  fallback={photos.gallery[i % photos.gallery.length]}
                />
              </div>
            ))}
          </Carousel>
        </div>
      </section>

      {/* Testimonials */}
      <section aria-label="Testimonials" className="band bg-terra-dark text-on">
        <div className="wrap">
          <h2 className="h-section mb-7">Testimonials</h2>
          <div>Customer reviews</div>
          <p className="mt-3 mb-[clamp(40px,6vw,96px)] max-w-[22em] font-display text-[clamp(24px,3vw,44px)] leading-tight">{home.reviewsLede}</p>
          {reviews.map((r, i) => (
            <div key={r._id ?? i} className="grid gap-x-8 gap-y-4 py-[clamp(28px,4vw,56px)] md:grid-cols-[1fr_1fr_1.3fr]">
              <b className="font-display text-[clamp(22px,2vw,28px)] font-normal md:col-start-2">{r.name}</b>
              <p className="m-0 text-[clamp(17px,1.5vw,21px)]">&ldquo;{r.quote}&rdquo;</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hours */}
      <section id="hours" aria-label="Opening hours" className="band">
        <div className="wrap grid border-y border-terra-dark md:grid-cols-2">
          <div className="px-[clamp(16px,3vw,40px)] py-[clamp(32px,5vw,80px)]">
            <h2 className="h-section">Hours</h2>
          </div>
          <div className="border-terra-dark px-[clamp(16px,3vw,40px)] py-[clamp(32px,5vw,80px)] max-md:border-t md:border-l">
            <div className="font-display text-[clamp(20px,2vw,30px)]">We are open Monday to Friday from</div>
            <p className="mt-4 mb-0 font-display text-[clamp(34px,4.6vw,68px)] leading-tight">
              {settings.weekdayHours.open} to {settings.weekdayHours.close}
            </p>
            <div className="mt-5 text-base">
              Saturday and Sunday {settings.weekendHours.open}–{settings.weekendHours.close}
              <br />
              <OpenNow weekday={settings.weekdayHours} weekend={settings.weekendHours} variant="long" />
            </div>
          </div>
        </div>
      </section>

      {/* Contact / pre-order */}
      <section id="contact" className="band pt-0">
        <div className="wrap grid gap-[clamp(32px,6vw,96px)] md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="h-section mb-6">{home.contactTitle}</h2>
            <p className="m-0 text-[19px]">{home.contactText}</p>
          </div>
          <div className="flex flex-col items-start gap-4">
            <p className="m-0 text-[19px]">
              Call or email us to pre-order. We&rsquo;ll confirm your order and pickup time.
            </p>
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="pill pill-solid">
              Call {settings.phone}
            </a>
            <a href={`mailto:${settings.email}?subject=Pre-order`} className="pill pill-line">
              Email {settings.email}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
