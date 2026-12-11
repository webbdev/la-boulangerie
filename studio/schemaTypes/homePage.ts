import { defineArrayMember, defineField, defineType } from "sanity";

const img = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "image",
    description: "Optional. Leave empty to keep the built-in default photo.",
    options: { hotspot: true },
    fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
  });

const gallery = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    description: "Optional. Leave empty to keep the built-in default photos.",
    of: [defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", type: "string" })] })],
  });

/** Singleton: all text and pictures on the home page, grouped by section. */
export const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "specials", title: "Specials" },
    { name: "about", title: "About" },
    { name: "offer", title: "Special offers" },
    { name: "more", title: "Gallery, reviews, contact" },
  ],
  fields: [
    defineField({ name: "heroTitle", title: "Headline", type: "string", group: "hero" }),
    defineField({ name: "heroText", title: "Intro", type: "text", rows: 2, group: "hero" }),
    { ...img("heroImage", "Hero picture"), group: "hero" },

    defineField({ name: "specialsTitle", title: "Title", type: "string", group: "specials" }),
    defineField({ name: "specialsText", title: "Text", type: "string", group: "specials" }),
    { ...gallery("specialsImages", "Carousel pictures"), group: "specials" },

    defineField({ name: "aboutTitle", title: "Title", type: "string", group: "about" }),
    defineField({ name: "aboutSubtitle", title: "Subtitle", type: "string", group: "about" }),
    defineField({ name: "aboutText", title: "Text", type: "text", rows: 5, group: "about" }),
    { ...img("aboutImage", "Picture"), group: "about" },

    defineField({ name: "offerTitle", title: "Title", type: "string", group: "offer" }),
    defineField({ name: "offerSubtitle", title: "Subtitle", type: "string", group: "offer" }),
    defineField({ name: "offerText", title: "Text", type: "text", rows: 2, group: "offer" }),
    { ...img("offerImage", "Picture"), group: "offer" },

    { ...gallery("galleryImages", "Gallery pictures"), group: "more" },
    defineField({ name: "reviewsLede", title: "Reviews intro", type: "string", group: "more" }),
    defineField({ name: "contactTitle", title: "Contact title", type: "string", group: "more" }),
    defineField({ name: "contactText", title: "Contact text", type: "text", rows: 3, group: "more" }),
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
});
