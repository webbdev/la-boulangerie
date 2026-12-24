import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Credits for the photographs used on this site.",
};

// Keep in step with src/assets/photos/CREDITS.md. CC BY photos must be credited here while the site uses them.
const ccBy = [
  {
    what: "Special offers",
    title: "Sourdough Bread Loaf",
    url: "https://commons.wikimedia.org/wiki/File:Sourdough_Bread_Loaf.jpg",
    author: "Agelaia",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
];

const unsplash = [
  { what: "Hero", author: "Jason Leung", url: "https://unsplash.com/photos/qE7ppzPwsog" },
  { what: "About", author: "Caroline Badran", url: "https://unsplash.com/photos/bMKifXw1ih4" },
  { what: "Specials (croissant)", author: "Bundo Kim", url: "https://unsplash.com/photos/Q1f9Bssx4sk" },
  { what: "Specials (pastry board)", author: "Ellie Ellien", url: "https://unsplash.com/photos/hXuCMwzsUJk" },
  { what: "Specials (knot buns)", author: "Oscar Nord", url: "https://unsplash.com/photos/zOliwDYxxDg" },
  { what: "Gallery (croissant tray)", author: "Conor Brown", url: "https://unsplash.com/photos/sqkXyyj4WdE" },
  { what: "Gallery (pastry basket)", author: "Richard Heinen", url: "https://unsplash.com/photos/_ZrT9thWCxU" },
  { what: "Gallery (cinnamon swirls)", author: "Josh Withers", url: "https://unsplash.com/photos/-fPAW8OmeNk" },
  { what: "Gallery (filled croissants)", author: "Andrea Riezzo", url: "https://unsplash.com/photos/Xt8ARul4H8o" },
];

export default function CreditsPage() {
  return (
    <>
      <section className="band bg-terra pb-[clamp(24px,3vw,40px)] text-on">
        <div className="wrap">
          <h1 className="text-[clamp(44px,6vw,90px)] leading-none">Photo credits</h1>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <div className="grid max-w-[44em] gap-10 text-[clamp(17px,1.4vw,19px)] [&_a]:underline [&_a]:underline-offset-2">
            <ul className="m-0 grid list-none gap-4 p-0">
              {ccBy.map((p) => (
                <li key={p.url}>
                  {p.what}: <a href={p.url}>{p.title}</a> by {p.author}, licensed under{" "}
                  <a href={p.licenceUrl}>{p.licence}</a>. Cropped and resized.
                </li>
              ))}
            </ul>
            <div>
              <p className="mt-0 mb-4">
                Other photos are from <a href="https://unsplash.com">Unsplash</a>, used under the{" "}
                <a href="https://unsplash.com/license">Unsplash License</a>, with thanks to:
              </p>
              <ul className="m-0 grid list-none gap-2 p-0">
                {unsplash.map((p) => (
                  <li key={p.url}>
                    {p.what}: <a href={p.url}>{p.author}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
