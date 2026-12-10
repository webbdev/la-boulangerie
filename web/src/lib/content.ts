import { cacheLife, cacheTag } from "next/cache";
import { seed } from "@/content/seed";
import { sanity } from "./sanity";
import type { Content, HomePage, MenuCategory, Review, SiteSettings } from "./types";

/** Cache tag shared by all CMS content; /api/revalidate clears it when Sanity publishes. */
export const CONTENT_TAG = "sanity-content";

const QUERY = `{
  "settings": *[_type == "siteSettings"][0],
  "home": *[_type == "homePage"][0],
  "menu": *[_type == "menuCategory"] | order(order asc) {
    _id, title, "slug": slug.current, order, items
  },
  "reviews": *[_type == "review"] | order(_createdAt asc) { _id, name, quote }
}`;

type Raw = {
  settings: Partial<SiteSettings> | null;
  home: Partial<HomePage> | null;
  menu: MenuCategory[] | null;
  reviews: Review[] | null;
};

/** Drop null/empty values so seed defaults show through for fields the editor left blank. */
function clean<T extends object>(obj: Partial<T> | null | undefined): Partial<T> {
  if (!obj) return {};
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  ) as Partial<T>;
}

/** All site content in one cached request. Falls back to seed content when Sanity is not configured or unreachable. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");

  if (!sanity) return seed;
  try {
    const raw = await sanity.fetch<Raw>(QUERY);
    return {
      settings: { ...seed.settings, ...clean(raw.settings) },
      home: { ...seed.home, ...clean(raw.home) },
      menu: raw.menu?.length ? raw.menu : seed.menu,
      reviews: raw.reviews?.length ? raw.reviews : seed.reviews,
    };
  } catch (err) {
    console.error("Sanity fetch failed, using seed content", err);
    return seed;
  }
}

export const gbp = (n: number) => `£${n.toFixed(2)}`;
