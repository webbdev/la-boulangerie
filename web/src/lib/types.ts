// Shared content types. Field names match the Sanity schemas in /studio/schemaTypes.

export type SanityImage = {
  _type?: "image";
  asset?: { _ref?: string; _id?: string; url?: string };
  alt?: string;
};

export type Hours = { open: string; close: string };

export type SiteSettings = {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  weekdayHours: Hours;
  weekendHours: Hours;
  policies: string;
  social: { label: string; url: string }[];
};

export type HomePage = {
  heroTitle: string;
  heroText: string;
  heroImage?: SanityImage;
  specialsTitle: string;
  specialsText: string;
  specialsImages?: SanityImage[];
  aboutTitle: string;
  aboutSubtitle: string;
  aboutText: string;
  aboutImage?: SanityImage;
  offerTitle: string;
  offerSubtitle: string;
  offerText: string;
  offerImage?: SanityImage;
  galleryImages?: SanityImage[];
  reviewsLede: string;
  contactTitle: string;
  contactText: string;
};

export type DietTag = "vegan" | "vegetarian" | "gluten-free";

export type MenuItem = {
  _key?: string;
  name: string;
  price?: number;
  description?: string;
  tags?: DietTag[];
  sizes?: { _key?: string; label: string; price: number }[];
};

export type MenuCategory = {
  _id?: string;
  title: string;
  slug: string;
  order: number;
  items: MenuItem[];
};

export type Review = { _id?: string; name: string; quote: string };

export type Content = {
  settings: SiteSettings;
  home: HomePage;
  menu: MenuCategory[];
  reviews: Review[];
};
